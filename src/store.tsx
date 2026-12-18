import { useEffect, useSyncExternalStore } from "react";
import type { SupabaseClient, Session } from "@supabase/supabase-js";
import {
  blank,
  values,
  write,
  combine,
  imported,
  loadJournal,
  batch,
  reconcile,
  type Data,
  type Journal,
} from "./journal";
import { validEntry } from "./validate";
import Ember from "./Ember";
import "./store.css";

const url = import.meta.env.VITE_SUPABASE_URL || "";
const publishable = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
const configured =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) &&
  /^sb_publishable_[\w-]+$/.test(publishable);
const prefix = "lernapp:" + import.meta.env.BASE_URL;
const choice = prefix + "mode";
const returnTo = prefix + "return";
const storageKey = prefix + "auth:" + url;
const journalKey = (user: string | null) =>
  prefix + "progress:" + (user ? url + ":" + user : "guest");
let client: SupabaseClient | undefined;
let startup: Promise<void> | undefined;
let timer: number | undefined;
let stamp = 0;
let busy = false;
let resetting = false;
let outdated = false;
let storageError = "";
let message = "";
let mode = "";

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function remember(value: string) {
  mode = value;
  try {
    localStorage.setItem(choice, value);
  } catch {
    storageError =
      "Der Browser blockiert die Speicherung. Bitte exportiere vor dem Schließen deinen Stand.";
  }
}
const listeners = new Set<() => void>();
function watch(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
let state = {
  ready: false,
  account: null as string | null,
  status: "Lädt …",
  data: {} as Data,
};
let journal = blank();
function refresh(status?: string) {
  state = {
    ...state,
    status:
      storageError || (!navigator.onLine ? "Offline" : status || state.status),
    data: values(journal),
  };
  listeners.forEach((fn) => fn());
}
function open(user: string | null) {
  stamp++;
  clearTimeout(timer);
  busy = false;
  resetting = false;
  outdated = false;
  storageError = "";
  state = { ...state, ready: true, account: user };
  journal = blank();
  const raw = read(journalKey(user));
  // One-time migration of the slider used by the first Pages version.
  if (!user && !raw && mode === "guest") {
    const capacity = read("capacity");
    if (capacity !== null && validEntry("load", Number(capacity))) {
      write(journal, "load", Number(capacity), false);
      try {
        localStorage.setItem(journalKey(null), JSON.stringify(journal));
        localStorage.removeItem("capacity");
      } catch {}
    }
  }
  if (raw)
    try {
      journal = loadJournal(raw, validEntry);
    } catch {
      try {
        localStorage.setItem(journalKey(user) + ":recovery", raw);
      } catch {
        storageError = "Sicherung fehlgeschlagen. Browser-Speicher prüfen.";
      }
      message =
        "Der gespeicherte Stand war unlesbar. Prüfe dein Backup vor dem Weiterlernen.";
    }
  refresh(user ? "Sync ausstehend" : "Lokal gespeichert");
  if (user) void sync();
}
function save(status?: string) {
  try {
    localStorage.setItem(journalKey(state.account), JSON.stringify(journal));
    storageError = "";
  } catch {
    storageError = "Speichern fehlgeschlagen. Bitte Stand exportieren.";
  }
  refresh(status);
}
function schedule() {
  if (!state.account || !navigator.onLine) return;
  clearTimeout(timer);
  timer = window.setTimeout(() => void sync(), 900);
}
function put(key: string, value: any) {
  if (!state.ready || resetting) return;
  write(journal, key, value ?? null, !!state.account);
  save(
    outdated
      ? "Cloud zurückgesetzt"
      : state.account
        ? "Sync ausstehend"
        : "Lokal gespeichert",
  );
  schedule();
}
async function sync(reset = false) {
  if (!client || !state.account || busy || outdated || !navigator.onLine)
    return;
  const generation = stamp;
  const changes = batch(journal);
  busy = true;
  resetting = reset;
  if (changes.length || reset) refresh("Synchronisiere …");
  try {
    const { data, error } = await client
      .rpc("lernapp_sync", {
        p_owner: state.account,
        p_epoch: journal.epoch,
        p_after: journal.cursor,
        p_changes: changes,
        p_reset: reset,
      })
      .abortSignal(AbortSignal.timeout(20000));
    if (generation !== stamp) return;
    if (error) throw error;
    if (data.reset) {
      outdated = true;
      message =
        "Deine Cloud-Daten wurden auf einem anderen Gerät gelöscht. Dieser Stand bleibt bis zu deiner Entscheidung lokal.";
      refresh("Cloud zurückgesetzt");
      return;
    }
    const before = journal.epoch;
    journal = reconcile(reset ? blank() : journal, data, changes, validEntry);
    const unresolved = Object.values(journal.rows).some((r) => r.conflict);
    const pending = batch(journal).length > 0;
    if (reset) {
      message = "Lokaler und Cloud-Lernstand gelöscht.";
      try {
        localStorage.removeItem(journalKey(state.account) + ":recovery");
      } catch {
        message =
          "Cloud gelöscht. Bitte lösche auch die Website-Daten dieses Browsers.";
      }
    }
    if (
      !before ||
      data.items.length ||
      reset ||
      state.status !== "Synchronisiert"
    )
      save(
        unresolved
          ? "Konflikt in Einstellungen"
          : pending
            ? "Sync ausstehend"
            : "Synchronisiert",
      );
    if (pending) schedule();
  } catch {
    if (generation === stamp) {
      if (reset)
        message =
          "Löschen nicht bestätigt. Bitte erst synchronisieren und neu prüfen.";
      refresh("Sync-Fehler");
    }
  } finally {
    if (generation === stamp) {
      busy = false;
      resetting = false;
    }
  }
}
function updateSession(session: Session | null) {
  const id = session?.user.id || null;
  if (state.ready && id === state.account) return;
  if (id) {
    message = "";
    remember("cloud");
  } else if (mode === "cloud") {
    remember("");
    message =
      "Deine Sitzung ist abgelaufen. Melde dich erneut an, um den Kontostand zu öffnen.";
  }
  open(id);
}
async function startAuth() {
  if (client) return client;
  const { createClient } = await import("@supabase/supabase-js");
  if (client) return client;
  client = createClient(url, publishable, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      flowType: "pkce",
      detectSessionInUrl: false,
      storageKey,
      storage: {
        getItem: (key) => localStorage.getItem(key),
        removeItem: (key) => localStorage.removeItem(key),
        setItem(key, value) {
          // No GitHub API calls. Discard provider tokens; only Supabase maintains the session.
          if (key === storageKey) {
            const session = JSON.parse(value);
            delete session.provider_token;
            delete session.provider_refresh_token;
            value = JSON.stringify(session);
          }
          localStorage.setItem(key, value);
        },
      },
    },
  });
  client.auth.onAuthStateChange((event, session) => {
    if (
      event === "SIGNED_IN" ||
      event === "SIGNED_OUT" ||
      event === "TOKEN_REFRESHED"
    ) {
      // Do not call another Supabase method under the auth lock.
      window.setTimeout(() => updateSession(session), 0);
    }
  });
  return client;
}
async function start() {
  mode = read(choice) || "";
  const q = new URLSearchParams(location.search);
  const code = q.get("code");
  const error = q.has("error") || location.hash.startsWith("#error=");
  if (code || error) {
    let route = "";
    try {
      route = sessionStorage.getItem(returnTo) || "";
      sessionStorage.removeItem(returnTo);
    } catch {}
    history.replaceState(
      null,
      "",
      location.pathname + (route.startsWith("#") ? route : ""),
    );
    if (route) window.dispatchEvent(new Event("hashchange"));
  }
  if (error)
    message =
      "Anmeldung abgebrochen oder abgelehnt. Du kannst im Gastmodus lernen.";
  if (!configured || (!code && !read(storageKey))) {
    if (mode === "cloud" && !message)
      message =
        "Dein Konto ist momentan nicht verbunden. Dein lokaler Kontostand bleibt erhalten.";
    return open(null);
  }
  try {
    const api = await startAuth();
    if (code) {
      const flowId = q.get("sb_flow_id");
      const res = await api.auth.exchangeCodeForSession(
        code,
        flowId ? { flowId } : undefined,
      );
      if (res.error)
        message =
          "Anmeldung fehlgeschlagen. Bitte im selben Browser erneut versuchen.";
    }
    const { data } = await api.auth.getSession();
    updateSession(data.session);
  } catch {
    message = "Anmeldung nicht erreichbar. Deine Gasteinträge bleiben lokal.";
    open(null);
  }
}
async function signIn() {
  if (!navigator.onLine || !configured) return;
  try {
    sessionStorage.setItem(returnTo, location.hash);
    const api = await startAuth();
    const { error } = await api.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: location.origin + import.meta.env.BASE_URL },
    });
    if (error) throw error;
  } catch {
    message =
      "GitHub-Anmeldung fehlgeschlagen. Browser-Speicher und Verbindung prüfen.";
    refresh();
  }
}
async function signOut() {
  if (
    !client ||
    !window.confirm(
      "Von diesem Gerät abmelden? Noch nicht synchronisierte Änderungen bleiben lokal dem Konto zugeordnet.",
    )
  )
    return;
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) {
    message = "Abmeldung fehlgeschlagen. Bitte Verbindung prüfen.";
    refresh();
    return;
  }
  remember("");
  message = "";
  open(null);
  location.replace(location.pathname);
}
function exportData() {
  const raw = JSON.stringify({ app: "Lernapp", version: 1, data: state.data });
  const href = URL.createObjectURL(
    new Blob([raw], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.download = "Lernapp-" + new Date().toISOString().slice(0, 10) + ".json";
  link.href = href;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 30000);
}
async function restore(file?: File) {
  const generation = stamp;
  try {
    let next: Data;
    if (file) {
      if (file.size > 10_000_000) throw Error();
      next = imported(await file.text(), validEntry);
    } else next = values(loadJournal(read(journalKey(null)) || "", validEntry));
    if (generation !== stamp || resetting) return;
    const count = Object.keys(next).filter((k) => !(k in state.data)).length;
    if (count === 0) {
      message = "Keine neuen Einträge. Bestehende Werte bleiben erhalten.";
      refresh();
      return;
    }
    if (
      !window.confirm(
        count +
          " neue Einträge hinzufügen? Gleiche Schlüssel behalten ihren aktuellen Wert." +
          (state.account ? " Neue Einträge werden synchronisiert." : ""),
      )
    )
      return;
    journal = combine(journal, next, !!state.account);
    message = count + " Einträge übernommen.";
    save(state.account ? "Sync ausstehend" : "Lokal gespeichert");
    schedule();
  } catch {
    if (generation === stamp) {
      message =
        "Import abgelehnt. Prüfe Dateiformat, Version und Größe (max. 10 MB).";
      refresh();
    }
  }
}
function clear() {
  if (state.account && !outdated) {
    if (busy) {
      message =
        "Synchronisation läuft. Bitte nach dem Abgleich erneut löschen.";
      refresh();
      return;
    }
    if (
      window.confirm(
        "Gesamten Kontofortschritt auf diesem Gerät und in der Cloud dauerhaft löschen? Andere Geräte werden beim nächsten Abgleich informiert.",
      )
    )
      void sync(true);
  } else if (
    window.confirm(
      "Diesen lokalen Lernstand einschließlich aller Einstellungen löschen?",
    )
  ) {
    journal = blank();
    outdated = false;
    message = "Stand zurückgesetzt.";
    try {
      localStorage.removeItem(journalKey(state.account) + ":recovery");
    } catch {}
    save("Lokal gespeichert");
    schedule();
  }
}
function Privacy() {
  return (
    <details>
      <summary>Datenschutz &amp; Speicherung</summary>
      <p>
        Wir speichern deinen Modus, Einstellungen, Antworten, Versuche und
        Zwischenstände im Browser. Der Offline-Speicher enthält die App und den
        Kurs. Ohne Anmeldung bleiben Lernstände auf diesem Gerät. Das Löschen
        der Website-Daten entfernt lokale Stände und die Sitzung. Sichere deinen
        Stand vorab per Export.
      </p>
      <p>
        GitHub Pages stellt die Seite bereit und protokolliert IP-Adressen zur
        Sicherheit. Beim optionalen Login identifiziert GitHub dich gegenüber
        Supabase. Wir fragen keine Repository-Rechte an. Supabase verarbeitet
        Kontodaten und speichert deine Lernstände für die Synchronisation. Die
        Sitzung bleibt im Browser. Gastdaten übernimmst du nur auf Wunsch.
      </p>
      <p>
        Die App verwendet keine Werbe- oder Analyse-Dienste. Trage keine
        vertraulichen Angaben in Antworten ein. Ein geteilter Browser ist kein
        privater Speicher. Die Kontodaten in Supabase Auth bleiben beim
        Zurücksetzen des Fortschritts bestehen.
      </p>
      <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">
        GitHub
      </a>{" "}
      · <a href="https://supabase.com/privacy">Supabase</a>
    </details>
  );
}
function SignIn() {
  return (
    <>
      <button
        type="button"
        disabled={!configured || !navigator.onLine}
        onClick={signIn}
      >
        Mit GitHub anmelden
      </button>
      <small>
        {!configured
          ? "Die Cloud ist noch nicht eingerichtet. Alle Übungen sind als Gast verfügbar."
          : !navigator.onLine
            ? "Die Anmeldung benötigt Internet."
            : "Mit GitHub und Supabase auf mehreren Geräten weiterlernen."}
      </small>
    </>
  );
}
function Settings() {
  const conflicts = Object.entries(journal.rows).filter(([, r]) => r.conflict);
  function resolve(k: string, local: boolean) {
    const row = journal.rows[k];
    if (!row.conflict) return;
    journal.rows[k] = {
      rev: row.rev,
      value: local ? row.value : row.conflict.value,
      dirty: local,
    };
    save("Sync ausstehend");
    schedule();
  }
  return (
    <section className="account-panel">
      <h2>{state.account ? "GitHub-Konto" : "Gastmodus"}</h2>
      <span role="status">{state.status}</span>
      {message && <p role="alert">{message}</p>}
      {state.account ? (
        <div className="account-row">
          <button
            onClick={() => void sync()}
            disabled={!navigator.onLine || outdated}
          >
            Jetzt synchronisieren
          </button>
          {journal.epoch && !outdated && read(journalKey(null)) && (
            <button onClick={() => void restore()}>Gaststand ergänzen</button>
          )}
          <button onClick={signOut}>Abmelden</button>
        </div>
      ) : (
        <SignIn />
      )}
      {conflicts.map(([k, r]) => (
        <details key={k}>
          <summary>Abweichende Stände für {k}</summary>
          <p>
            Beide Geräte haben diesen Eintrag geändert. Welcher Stand soll
            gelten?
          </p>
          <pre>{JSON.stringify(r.value, null, 2)}</pre>
          <button onClick={() => resolve(k, true)}>
            Lokalen Stand behalten
          </button>
          <pre>{JSON.stringify(r.conflict?.value, null, 2)}</pre>
          <button onClick={() => resolve(k, false)}>
            Cloud-Stand behalten
          </button>
        </details>
      ))}
      <h3>Sicherung</h3>
      <p>
        Der Export enthält deine Antworten und Einstellungen. Beim Import
        ergänzen wir fehlende Einträge.
      </p>
      <div className="account-row">
        <button onClick={exportData}>JSON exportieren</button>
        <label className="backup-input">
          JSON importieren
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              void restore(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className="account-clear"
          disabled={
            !!state.account &&
            !outdated &&
            (!navigator.onLine || !journal.epoch)
          }
          onClick={clear}
        >
          {outdated
            ? "Veralteten Stand verwerfen"
            : state.account
              ? "Konto-Fortschritt löschen"
              : "Gaststand zurücksetzen"}
        </button>
      </div>
      <Privacy />
    </section>
  );
}
function Login() {
  return (
    <section className="account-panel login-panel">
      <Ember size={92} />
      <h1>Willkommen bei Lernapp</h1>
      <p>Ich bin Ember. Wie möchtest du lernen?</p>
      {message && <p role="alert">{message}</p>}
      <button
        className="guest-button"
        onClick={() => {
          remember("guest");
          message = "";
          open(null);
        }}
      >
        Als Gast fortfahren
      </button>
      <small>Dein Fortschritt bleibt in diesem Browser.</small>
      <SignIn />
      <Privacy />
    </section>
  );
}
export function useStore() {
  const snapshot = useSyncExternalStore(watch, () => state);
  useEffect(() => {
    startup ??= start();
    const online = () => {
      refresh(state.account ? "Sync ausstehend" : "Lokal gespeichert");
      void sync();
    };
    const focus = () => {
      if (!document.hidden) void sync();
    };
    const storage = (event: StorageEvent) => {
      // Another tab can sign in or out while the SDK is still unloaded here.
      // Discard the old view before reading any data for the next identity.
      if (event.key === storageKey || event.key === null) {
        let nextId = null;
        try {
          nextId = JSON.parse(read(storageKey) || "null")?.user?.id ?? null;
        } catch {}
        if (nextId !== state.account || event.key === null) {
          stamp++;
          state = { ready: false, account: null, status: "Lädt …", data: {} };
          listeners.forEach((fn) => fn());
          location.reload();
          return;
        }
      }
      if (event.key === journalKey(state.account) && !storageError) {
        try {
          const current = read(journalKey(state.account));
          if (current !== event.newValue) return;
          const other = current ? loadJournal(current, validEntry) : blank();
          if (other.cursor >= journal.cursor || other.epoch !== journal.epoch) {
            journal = other;
            refresh();
            schedule();
          }
        } catch {
          /* Ignore unrelated or malformed browser changes. */
        }
      }
    };
    addEventListener("storage", storage);
    addEventListener("online", online);
    addEventListener("offline", online);
    addEventListener("focus", focus);
    const tick = setInterval(focus, 90000);
    return () => {
      removeEventListener("storage", storage);
      removeEventListener("online", online);
      removeEventListener("offline", online);
      removeEventListener("focus", focus);
      clearInterval(tick);
    };
  }, []);
  return {
    ...snapshot,
    put,
    settings: <Settings />,
    login:
      snapshot.ready && !snapshot.account && mode !== "guest" ? (
        <Login />
      ) : null,
  };
}
