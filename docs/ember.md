# Ember

## Herkunft

Ember übernimmt den Avatar **Glut** aus dem Schulprojekt [Shithead](https://github.com/SBEJohFun/shithead), Set Pixel-Arkade, Kennung B2 gemäß `src/avatars.ts`. Die Übernahme in die Lernapp erfolgt auf ausdrücklichen Wunsch des Projektbeteiligten. Eine allgemeine Lizenz für eine weitere Verbreitung des Sprites ist damit nicht verbunden.

Die Quelle ist [avatars/96/B2.gif](https://github.com/SBEJohFun/shithead/blob/main/avatars/96/B2.gif), Git-Blob `9090ca7d3202b61e0d2dabf917dcbc48d3eb6b8c`. Das Original hat 36 Bilder zu je 100 ms mit 96 × 96 Pixeln. Für `scripts/glut.png` wurde jedes Bild auf sein logisches Raster von 24 × 24 Pixeln gebracht und verlustfrei nebeneinander angeordnet. Beim Import wurde jedes zurückvergrößerte Bild mit dem Original auf RGBA-Ebene verglichen. Die Lernapp lädt keine Inhalte aus dem ursprünglichen Repository nach.

## Animation

`public/ember.png` enthält pro Zeile 36 transparente 32 × 32 Pixel große Frames. Die erste Zeile übernimmt alle Ursprungsbilder mit einem vier Pixel breiten Rand. Neun weitere Zeilen erweitern das Original mit eigenen Gesichtsausdrücken, Gesten und Effekten. Auf dem Bildschirm entspricht die Figur etwa drei Vierteln der gewählten Seitenlänge.

| Stimmung | Bewegung |
| --- | --- |
| idle | Ursprünglicher Zyklus einschließlich Blinzeln, Blickwechsel, Mund und Feuer |
| happy | Sprung und Lächeln |
| sad | Flamme schrumpft und erholt sich |
| thinking | Wandernder Blick, Hand am Kinn und Fragezeichen |
| excited | Größere Flamme, Sprung und Funken |
| sleeping | Geschlossene Augen, Glimmen und aufsteigende Z-Zeichen |
| celebrating | Sprung und zwei kleine Feuerwerke |
| encouraging | Aufmunterndes Zwinkern und Daumen nach oben |
| surprised | Große Augen, kurze Stichflamme und Ausrufezeichen |
| reading | Blick übers Buch und Umblättern |

Die Komponente `src/Ember.tsx` akzeptiert `mood`, `size` in CSS-Pixeln, `hidden` und `still`. Der Lernablauf steuert die Stimmung. In `idle`, `thinking` und `reading` wechselt Ember nach 90 Sekunden Inaktivität automatisch zu `sleeping`. Eingaben wecken ihn auf. Die Bewegung läuft mit CSS in 36 diskreten Schritten. Außerhalb des Sichtfelds pausiert sie. Bei reduzierter Bewegung sieht man das erste Bild der aktuellen Stimmung. Fachliches Feedback steht im Begleittext.

## Erweitern

1. Einen Eintrag am Ende von `moods` in `scripts/ember.py` und `src/Ember.tsx` ergänzen.
2. In `draw_frame` eine neue Pose mit der bestehenden Palette entwerfen. Pro Frame stehen 32 × 32 Pixel zur Verfügung. Maximal 16 Farben einschließlich Transparenz verwenden.
3. In `src/ember.css` die zweite Komponente von `background-size` auf Zeilenzahl × 100 % anpassen.
4. Vom Projektverzeichnis aus `python -m pip install Pillow` und `python scripts/ember.py` ausführen. Das Skript erzeugt die Sprites und beide App-Icons. Die erzeugten Dateien gehören ins Repository. Der reguläre App-Build benötigt kein Python.
5. Die neue Stimmung einer Situation im Lernablauf zuordnen und mit sowie ohne Animation prüfen.
