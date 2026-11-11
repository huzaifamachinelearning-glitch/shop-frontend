"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/");
    } catch {
      setError("Server se connect nahi ho paya. Ek minute baad dobara try karo.");
      setLoading(false);
    }
  };

  return (
    <div className="page-narrow">
      <div className="panel">
        <h1 style={{ textAlign: "center" }}>Welcome back</h1>
        <p className="muted" style={{ textAlign: "center", marginBottom: 24 }}>
          Apne account me login karo
        </p>

        <form onSubmit={handleLogin}>
          <label className="label">Email</label>
          <input
            type="email"
            className="field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label className="label">Password</label>
          <input
            type="password"
            className="field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="muted" style={{ textAlign: "center", marginTop: 18 }}>
          Naya account?{" "}
          <Link href="/signup" className="link-green">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}