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
  category: string;
  variants: Variant[];
};

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = ["all", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h1>Products</h1>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 8 }}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {!loading && filtered.length === 0 && <p>Koi product nahi mila</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => router.push(`/products/${p.id}`)}
            style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, cursor: "pointer" }}
          >
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p>₹{p.price}</p>
          </div>
        ))}
      </div>
    </main>
  );
}