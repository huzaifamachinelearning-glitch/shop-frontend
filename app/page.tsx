"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  stock: number;
};

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  variants: Variant[];
};

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Shop</h1>
        {user ? (
          <div>
            <span>Welcome, {user.name}</span>{" "}
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <button onClick={() => router.push("/login")}>Login</button>
        )}
      </div>

      <h2 style={{ marginTop: 30 }}>Products</h2>

      {loading && <p>Loading...</p>}
      {!loading && products.length === 0 && <p>Koi product nahi mila</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {products.map((p) => (
          <div key={p.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12 }}>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p>₹{p.price}</p>
            <p style={{ fontSize: 12, color: "#666" }}>
              {p.variants.map((v) => `${v.size || ""} ${v.color || ""}`).join(", ")}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}