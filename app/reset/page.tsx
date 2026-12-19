"use client";
import { useState } from "react";
import { C, sr, sn } from "@/lib/theme";

export default function ResetPage() {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("busy");
    setError(null);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: window.location.hash.slice(1), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
      setStatus("done");
    } catch (err: any) {
      setStatus("idle");
      setError(err instanceof TypeError ? "Can't connect right now. Try again." : err.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.sand, ...sr, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: "320px" }}>
        <h1 style={{ ...sr, fontSize: "22px", fontWeight: "normal", color: C.cream, margin: "0 0 10px" }}>Choose a New Password</h1>
        {status === "done" ? (
          <p role="status" style={{ fontSize: "14px", color: C.sand, lineHeight: 1.7, margin: "0 0 20px" }}>Your new password is saved. You can sign in with it now.</p>
        ) : (
          <>
            <p style={{ fontSize: "13px", color: C.dim, lineHeight: 1.7, margin: "0 0 20px" }}>Use at least 8 characters.</p>
            <input type="password" required minLength={8} placeholder="New password" aria-label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", background: C.surface, border: `1px solid ${C.hi}`, padding: "11px 12px", color: C.cream, fontSize: "16px", ...sr, outline: "none", boxSizing: "border-box", marginBottom: "14px" }} />
            {error && <div role="alert" style={{ color: "#E8AAAA", fontSize: "13px", lineHeight: 1.6, marginBottom: "12px" }}>{error}</div>}
            <button type="submit" disabled={status === "busy"} style={{ width: "100%", padding: "13px", background: `${C.gold}18`, border: `1px solid ${C.gold}55`, color: C.gold, cursor: "pointer", ...sn, fontSize: "9px", letterSpacing: "4px", textTransform: "uppercase", marginBottom: "14px" }}>
              {status === "busy" ? "Saving…" : "Save Password"}
            </button>
          </>
        )}
        <a href="/login" style={{ display: "block", textAlign: "center", ...sn, fontSize: "11px", color: C.dim, letterSpacing: "1px", textDecoration: "none" }}>Go to sign in</a>
      </form>
    </div>
  );
}
