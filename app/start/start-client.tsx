"use client";

import { useState } from "react";

export default function StartClient() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function begin() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email || null }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to start checkout");
      }
      const data = await res.json();
      if (!data?.url) throw new Error("Checkout URL missing");
      window.location.href = data.url;
    } catch (e: any) {
      setError(e?.message ?? "Unknown error");
      setLoading(false);
    }
  }

  return (
    <div>
      <label className="label">Receipt email (optional)</label>
      <input
        className="input"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button className="btn" onClick={begin} disabled={loading}>
          {loading ? "Redirecting…" : "Proceed to Stripe Checkout"}
        </button>
        <a className="btn secondary" href="/">Back</a>
      </div>
      {error && (
        <p className="p" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      )}
    </div>
  );
}
