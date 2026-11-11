"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type WishlistItem = {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    category: string;
    imageUrls: string[];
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
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    fetchWishlist();
  };

  if (loading) return <p className="page muted">Loading...</p>;

  return (
    <div className="container-x section">
      <h1>Wishlist</h1>
      {items.length === 0 && <p className="muted">Wishlist khaali hai.</p>}

      <div className="grid-products" style={{ marginTop: 20 }}>
        {items.map((item) => (
          <div key={item.id} className="pcard">
            <div className="pcard-img" onClick={() => router.push(`/products/${item.product.id}`)}>
              {item.product.imageUrls?.[0] ? (
                <img src={item.product.imageUrls[0]} alt={item.product.name} />
              ) : (
                <span className="pcard-empty">K</span>
              )}
            </div>
            <div className="pcard-body">
              {item.product.category && <p className="pcard-cat">{item.product.category}</p>}
              <h3 className="pcard-name">{item.product.name}</h3>
              <p className="pcard-price">₹{item.product.price.toLocaleString("en-IN")}</p>
              <button
                className="btn-small btn-danger"
                style={{ marginTop: 10 }}
                onClick={() => removeItem(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}