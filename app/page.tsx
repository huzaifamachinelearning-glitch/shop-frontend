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
  imageUrls: string[];
  variants: Variant[];
};

const formatPrice = (n: number) => "₹" + n.toLocaleString("en-IN");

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
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = [
    "all",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
  ];

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Kamal Textile</p>
        <h1>Classic Style, Crafted for Comfort</h1>
        <div className="rule" />
        <p className="hero-sub">
          Quality fabrics and timeless designs for the whole family.
        </p>
        <a href="#collection" className="hero-btn">
          Shop the collection
        </a>
      </section>

      <main id="collection" className="container-x section">
        <h2 className="section-title" style={{ textAlign: "center" }}>
          Our Collection
        </h2>

        <div className="toolbar">
          <input
            type="text"
            className="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="pills">
            {categories.map((c) => (
              <button
                key={c}
                className={`pill ${category === c ? "active" : ""}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading && <p>Loading...</p>}
        {!loading && filtered.length === 0 && <p>Koi product nahi mila</p>}

        <div className="grid-products">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="pcard"
              onClick={() => router.push(`/products/${p.id}`)}
            >
              <div className="pcard-img">
                {p.imageUrls && p.imageUrls.length > 0 ? (
                  <img src={p.imageUrls[0]} alt={p.name} />
                ) : (
                  <span className="pcard-empty">K</span>
                )}
              </div>
              <div className="pcard-body">
                {p.category && <p className="pcard-cat">{p.category}</p>}
                <h3 className="pcard-name">{p.name}</h3>
                <p className="pcard-price">{formatPrice(p.price)}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}