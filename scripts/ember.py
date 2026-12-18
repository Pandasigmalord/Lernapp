"""Rebuild Ember's pixel animation sheets and PWA icons with Pillow."""
from math import cos, sin, pi
from pathlib import Path
from PIL import Image, ImageDraw

src = Image.open(Path(__file__).with_name('glut.png'))
original = [src.crop((24*i, 0, 24*(i+1), 24)) for i in range(36)]
moods = 'idle happy sad thinking excited sleeping celebrating encouraging surprised reading'.split()
sheet = Image.new("RGBA", (36*32, len(moods)*32))
ink, cheek, orange, bright, core, coal = '#150f2d', '#f6764b', '#ff702a', '#ffde51', '#fff7b2', '#a32b47'
mint, lavender = '#71edbd', '#c4adff'


def draw_frame(mood, t, base):
    frame = Image.new('RGBA', (32, 32))
    if mood == 'idle':
        frame.paste(base, (4, 4))
        return frame

    # Preserve the original dancing flame. Redraw only the expression.
    fire = base.copy()
    d = ImageDraw.Draw(fire)
    for y, start, end in [(11, 6, 17), (12, 5, 18), (13, 5, 18),
                          (14, 5, 18), (15, 5, 18), (16, 5, 18),
                          (17, 5, 17), (18, 5, 17), (19, 6, 17)]:
        d.line((start, y, end, y), fill=bright)
    for y, margin in enumerate([4, 1, 0, 0, 0, 0, 1, 2], 12):
        d.line((6+margin, y, 17-margin, y), fill=core)

    def stamp(x, y, *pixels):
        for row, line in enumerate(pixels):
            for col, value in enumerate(line):
                if value != '.':
                    d.point((x+col, y+row), fill={
                        '#': ink, 'p': cheek, 'o': orange, 'y': bright, 'w': core,
                        'c': coal, 'v': lavender, 'm': mint,
                    }[value])
    def flash(x, y, color, size):
        if size > 0:
            d.line((x-size, y, x+size, y), fill=color)
            d.line((x, y-size, x, y+size), fill=color)
        if size >= 0:
            d.point((x, y), fill=core)

    i = t % 18
    lift = [0,0,1,1,1,0,0,0,0,-1,-1,-1,0,0,0,0,0,0][i]
    look = int(round(1.25*sin(t*pi/18)))
    dx, dy = 4, 4
    blink = t in [15, 16, 33]
    smile = mood in ('happy', 'excited', 'celebrating', 'encouraging')
    eye_y = 13 - lift
    if mood == 'reading':
        eye_y = 13
    for side, x in enumerate([8,14]):
        stamp(x + (1 if side else -1), eye_y+3, 'pp')
        if smile and (mood != 'encouraging' or (side and i < 10)):
            stamp(x-1, eye_y, '.##.', '#..#')
        elif mood == 'sleeping':
            stamp(x-1, eye_y+1, '#..#', '.##.')
        elif mood == 'sad':
            stamp(x-1, eye_y-1, '##..' if side else '..##', '..##' if side else '##..')
            stamp(x, eye_y+1, '##', '##')
        elif blink:
            stamp(x-1, eye_y+1, '####')
        elif mood == 'surprised':
            stamp(x-1, eye_y-1, '.##.', '#w##', '####', '.##.')
        else:
            stamp(x+look, eye_y, '##', '##', '##')
            stamp(x-1+look, eye_y-1, '.###' if side else '###.')

    if smile:
        if mood in ['excited','celebrating'] or i < 9:
            stamp(10, eye_y+2, '####', '#pp#', '.##.')
        else:
            stamp(10, eye_y+3, '#..#', '.##.')
    elif mood == 'sad':
        stamp(10, eye_y+3, '.##.', '#..#')
    elif mood == 'surprised' or (mood == 'sleeping' and t < 14):
        stamp(10, eye_y+2, '.##.', '#cc#', '.##.')
    elif mood == 'thinking':
        stamp(10, eye_y+4, '##', '..#')
    else:
        stamp(11, eye_y+4, '##')

    if mood in ['happy','excited','celebrating','surprised']:
        dy -= [0,-1,0,2,3,4,4,3,2,0,-1,0,0,0,0,0,0,0][i]
        if mood == 'surprised' and i > 3:
            dy = 3
        if mood in ['excited','surprised'] and 2 <= i <= 8:
            fire = fire.resize((26,26), Image.Resampling.NEAREST)
            dx -= 1
    elif mood == 'sleeping' or mood == 'sad':
        height = (20 + int(t > 17)) if mood == 'sleeping' else [24,23,22,21,20,20,20,20,20,21,22,23,23,23,24,24,24,24][i]
        width = 22 if mood == 'sleeping' else (24 if height > 21 else 22)
        fire = fire.resize((width, height), Image.Resampling.NEAREST)
        dy, dx = 28-height, 16-width//2
    elif mood == 'thinking':
        dx += look

    frame.paste(fire, (dx, dy))
    d = ImageDraw.Draw(frame)
    if mood == 'reading':
        y = 20 + lift
        stamp(7,y,'#####........#####', '#mwww###..###wwwm#', '#mwwwwww##wwwwwwm#',
              '#mwcccww##wwcccwm#', '#mwwwwww##wwwwwwm#', '#mwccwww##wwwccwm#',
              '#mwwwwww##wwwwwwm#', '#mmmmmm####mmmmmm#', '#######....#######')
        if 9 <= i <= 13:
            page = [5,3,0,-3,-5][i-9]
            d.polygon([(15, y+2), (15+page,y-2), (15+page, y+4), (15,y+7)], fill=core, outline=coal)
    elif mood == 'thinking':
        stamp(26,3-lift,'yyy','..y','.yy','.y.','...','.y.')
        stamp(17+look,22-lift,'.###.','#ywy#','#oyy#','.###.')
    elif mood == 'sleeping':
        stamp(21+int(i/9), 9-int(i/3), 'yyy','..y','.y.','y..','yyy')
        if i >= 8:
            stamp(26,8-int(i/3),'ww','.w','w.','ww')
    elif mood == 'encouraging':
        stamp(23,16-2*lift, '..##..', '.#wy#.', '.#yy#.', '#yyy##', '#yyyy#', '#oyyy#', '.####.')
        flash(27,10-lift, bright, 1 if i < 7 else 0)
    elif mood == 'surprised':
        stamp(26,3+lift, 'yy', 'yy','yy','yy','..','ww')
    elif mood in ['excited', 'celebrating', 'happy']:
        for k, (x, y) in enumerate([(3, 10), (28, 16), (4, 22), (26, 5)]):
            age = (t+5*k)%12
            flash(x, y-age//2, bright if k%2 else orange, [0,1,1,2,1,1,0,0,-1,-1,-1,-1][age])
        if mood == 'celebrating':
            for k, (x, y) in enumerate([(6,6), (25,8)]):
                age = (t+k*9)%18
                if age < 8:
                    for n in range(8):
                        angle = n*pi/4
                        flash(round(x+age*cos(angle)), round(y+age*sin(angle)),
                              [lavender, bright, mint][(n+k)%3], int(age in [3,5]))
    return frame


for j, mood in enumerate(moods):
    for i, base in enumerate(original):
        sheet.paste(draw_frame(mood, i, base), (32*i,32*j))
# Use an exact indexed PNG, avoiding quantization of the original palette.
palette = sorted(c for _, c in sheet.getcolors())
assert palette[0] == (0, 0, 0, 0) and len(palette) <= 16
indexed = Image.new("P", sheet.size)
indexed.putpalette([v for c in palette for v in c[:3]])
indexed.putdata([palette.index(c) for c in (sheet.get_flattened_data() if hasattr(sheet, "get_flattened_data") else sheet.getdata())])
indexed.save("public/ember.png", optimize=True, bits=4, transparency=0)
assert Image.open("public/ember.png").convert("RGBA").tobytes() == sheet.tobytes()
for size in [192, 512]:
    icon = Image.new('RGB', (size, size), '#231935')
    side = int(.74*size)
    face = original[0].resize((side,side), Image.Resampling.NEAREST)
    icon.paste(face, ((size-side)//2,)*2, face)
    icon.save("public/icon-%d.png"%size, optimize=True)
