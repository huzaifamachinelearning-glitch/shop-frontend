"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type WishlistItem = {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    description: string;
  };
};

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const getToken = () => localStorage.getItem("token");

  const fetchWishlist = () => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (id: string) => {
    const token = getToken();
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchWishlist();
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h1>Wishlist</h1>

      {items.length === 0 && <p>Wishlist khaali hai</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {items.map((item) => (
          <div key={item.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12 }}>
            <h3
              onClick={() => router.push(`/products/${item.product.id}`)}
              style={{ cursor: "pointer" }}
            >
              {item.product.name}
            </h3>
            <p>₹{item.product.price}</p>
            <button onClick={() => removeItem(item.id)} style={{ color: "red" }}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}