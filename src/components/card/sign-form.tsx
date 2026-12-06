"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { pushSupport, refreshCardSubscription, subscribeToCard } from "@/lib/push-client";
import { hasSigned, markSigned } from "@/lib/signed-cards";

type NotifState =
  | "idle"
  | "requesting"
  | "subscribed"
  | "failed"
  | "denied"
  | "needs-install"
  | "unsupported";

const NOTIF_LABEL: Record<NotifState, string> = {
  idle: "Tell me when the tale continues ✦",
  requesting: "Turning notifications on…",
  subscribed: "You'll hear when the next chapter is written ✨",
  failed: "That didn't work — tap to try again",
  denied: "Notifications are blocked in your browser settings",
  "needs-install": "Add this page to your Home Screen to get notifications",
  unsupported: "Notifications aren't supported on this device",
};

const cardStyle: React.CSSProperties = {
  background: "var(--surface)",
  borderRadius: 16,
  padding: "1.75rem 1.6rem 1.5rem",
  border: "1px solid var(--line)",
  borderTop: "4px solid var(--accent)",
  boxShadow: "0 6px 28px rgba(45, 35, 24, .08)",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: ".68rem",
  letterSpacing: ".18em",
  textTransform: "uppercase",
  color: "var(--muted)",
  marginBottom: ".5rem",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: ".55rem 0 .65rem",
  border: "none",
  borderBottom: "1.5px solid var(--faint)",
  background: "transparent",
  fontSize: "1rem",
  color: "var(--ink)",
  fontFamily: "inherit",
};

// Shown once this browser has signed: a thank-you and the push opt-in.
function Signed({ token }: { token: string }) {
  const [state, setState] = useState<NotifState>("idle");

  // If this browser opted in before, say so — and re-send its subscription,
  // which the browser may have rotated since the last visit.
  useEffect(() => {
    let cancelled = false;
    refreshCardSubscription(token).then((subscribed) => {
      if (subscribed && !cancelled) setState("subscribed");
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function subscribe() {
    const support = pushSupport();
    if (support !== "supported") {
      setState(support);
      return;
    }
    setState("requesting");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "idle");
        return;
      }
      setState((await subscribeToCard(token)) ? "subscribed" : "failed");
    } catch (err) {
      console.error("[push] subscribe failed", err);
      setState("failed");
    }
  }

  const actionable = state === "idle" || state === "failed" || state === "requesting";

  return (
    <div
      style={{
        ...cardStyle,
        textAlign: "center",
        color: "var(--ink-soft)",
        fontSize: ".95rem",
        lineHeight: 1.65,
      }}
    >
      <p style={{ margin: 0, fontSize: "1.35rem", color: "var(--accent)" }}>✦</p>
      <p style={{ margin: ".6rem 0 0" }}>
        Your line is written, and the token travels on. The tale is richer
        for having met you ✨
      </p>

      {actionable ? (
        <button
          onClick={subscribe}
          disabled={state === "requesting"}
          style={{
            marginTop: "1.2rem",
            padding: ".55rem 1.1rem",
            border: "1.5px solid var(--accent)",
            borderRadius: 8,
            background: "transparent",
            color: "var(--accent-strong)",
            fontSize: ".82rem",
            fontWeight: 600,
            letterSpacing: ".04em",
            cursor: state === "requesting" ? "default" : "pointer",
            fontFamily: "inherit",
          }}
        >
          {NOTIF_LABEL[state]}
        </button>
      ) : (
        <p style={{ margin: ".8rem 0 0", fontSize: ".82rem", color: "var(--muted)" }}>
          {NOTIF_LABEL[state]}
        </p>
      )}
    </div>
  );
}

export function SignForm({ token }: { token: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (hasSigned(token)) setSubmitted(true);
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/cards/${token}/entries`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, message: message || null }),
      });
      if (!res.ok) {
        if (res.status === 422) {
          const body = await res.json().catch(() => ({}));
          setError(
            body.error === "invalid_message"
              ? "Your note is too long (max 10 000 characters)."
              : "Please enter a name (1–40 chars).",
          );
        } else {
          setError("Something went wrong.");
        }
        return;
      }
      markSigned(token);
      setSubmitted(true);
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (submitted) return <Signed token={token} />;

  return (
    <form onSubmit={submit} style={{ ...cardStyle, display: "grid", gap: "1.4rem" }}>
      <div>
        <label htmlFor="sign-name" style={labelStyle}>
          Who holds the token now?
        </label>
        <input
          id="sign-name"
          className="sign-input"
          style={inputStyle}
          placeholder="The name the tale will remember you by"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={40}
          required
        />
      </div>

      <div>
        <label htmlFor="sign-note" style={labelStyle}>
          What are you thankful for?{" "}
          <span style={{ textTransform: "none", letterSpacing: 0, fontSize: ".78rem" }}>
            (optional)
          </span>
        </label>
        <textarea
          id="sign-note"
          className="sign-textarea"
          style={{
            ...inputStyle,
            minHeight: 120,
            resize: "vertical",
            lineHeight: 1.65,
            fontSize: ".95rem",
          }}
          placeholder="A moment, a feeling, or simply a thank you…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={10000}
        />
      </div>

      {error && (
        <span role="alert" style={{ color: "var(--danger)", fontSize: ".82rem", marginTop: "-.5rem" }}>
          {error}
        </span>
      )}

      <button
        type="submit"
        disabled={busy}
        className="pass-btn"
        style={{
          padding: ".85rem",
          border: "none",
          borderRadius: 10,
          background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-strong) 100%)",
          color: "var(--on-accent)",
          fontSize: ".95rem",
          fontWeight: 600,
          letterSpacing: ".05em",
          cursor: busy ? "default" : "pointer",
          opacity: busy ? 0.65 : 1,
          fontFamily: "inherit",
          boxShadow: "0 3px 10px rgba(45, 35, 24, .2)",
        }}
      >
        {busy ? "Writing you into the tale…" : "Pass it forward  ✦"}
      </button>
    </form>
  );
}
