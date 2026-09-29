"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("Not checked");

  async function checkBackend() {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/health`
      );

      const data = await response.json();
      setStatus(JSON.stringify(data));
    } catch {
      setStatus("Backend connection failed");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-8">
      <h1 className="text-3xl font-bold">Hello from Shop Frontend</h1>

      <button
        onClick={checkBackend}
        className="rounded bg-blue-600 px-5 py-3 text-white"
      >
        Check Backend
      </button>

      <p>Backend status: {status}</p>
    </main>
  );
}