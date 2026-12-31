"use client";
import { useEffect, useState } from "react";

type Profile = { locale: string; reduced_motion: boolean };

function requestProof() {
  return (
    document.cookie
      .split("; ")
      .find((item) => item.startsWith("__Host-pmv-csrf="))
      ?.split("=")[1] ?? ""
  );
}

function clearSessionPreferences() {
  try {
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith("pmv.assistant.v1.session."))
        sessionStorage.removeItem(key);
  } catch {
    /* Storage may be disabled. */
  }
}
export function AccountPreferences() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [status, setStatus] = useState("Loading account preferences…");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/v1/account/profile", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401) {
          clearSessionPreferences();
          setSignedOut(true);
          setStatus("");
          return;
        }
        if (!response.ok) throw new Error();
        const data: Profile = await response.json();
        if (!controller.signal.aborted) {
          setProfile(data);
          setStatus("");
        }
      } catch {
        if (!controller.signal.aborted)
          setStatus("Account preferences are unavailable. Reload to retry.");
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function submit(logout: boolean) {
    setBusy(true);
    try {
      const response = await fetch(
        "/v1/account/" + (logout ? "session" : "profile"),
        {
          method: logout ? "DELETE" : "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": requestProof(),
          },
          body: logout ? undefined : JSON.stringify(profile),
        },
      );
      if (response.status === 401 || (logout && response.ok)) {
        setProfile(null);
        clearSessionPreferences();
        setSignedOut(true);
        setStatus("Signed out.");
        return;
      }
      if (!response.ok) throw new Error();
      setStatus("Preferences saved.");
    } catch {
      setStatus("Your request could not be confirmed. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Account preferences">
      <p role="status">{status}</p>
      {signedOut && <a href="/account/login">Sign in</a>}
      {profile && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit(false);
          }}
        >
          <fieldset disabled={busy}>
            <legend>Preferences</legend>
            <label>
              Language{" "}
              <select
                value={profile.locale}
                onChange={(e) =>
                  setProfile({ ...profile, locale: e.target.value })
                }
              >
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">हिन्दी</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={profile.reduced_motion}
                onChange={(e) =>
                  setProfile({ ...profile, reduced_motion: e.target.checked })
                }
              />{" "}
              Reduce motion
            </label>
            <button type="submit">Save preferences</button>
            <button type="button" onClick={() => void submit(true)}>
              Sign out
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
