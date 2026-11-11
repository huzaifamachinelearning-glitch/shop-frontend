"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const signupRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const signupData = await signupRes.json();

      if (!signupRes.ok) {
        setError(signupData.error || "Signup failed");
        setLoading(false);
        return;
      }

      const loginRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        router.push("/login");
        return;
      }

      localStorage.setItem("token", loginData.token);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      router.push("/");
    } catch {
      setError("Server se connect nahi ho paya. Ek minute baad dobara try karo.");
      setLoading(false);
    }
  };

  return (
    <div className="page-narrow">
      <div className="panel">
        <h1 style={{ textAlign: "center" }}>Create account</h1>
        <p className="muted" style={{ textAlign: "center", marginBottom: 24 }}>
          Kamal Textile me aapka swagat hai
        </p>

        <form onSubmit={handleSignup}>
          <label className="label">Name</label>
          <input
            type="text"
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="muted" style={{ textAlign: "center", marginTop: 18 }}>
          Pehle se account hai?{" "}
          <Link href="/login" className="link-green">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}