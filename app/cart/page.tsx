"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: string;
  quantity: number;
  variant: {
    id: string;
    size: string | null;
    color: string | null;
    extraPrice: number;
    product: {
      name: string;
      price: number;
      imageUrls?: string[];
    };
  };
};

const money = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("token");

  const fetchCart = () => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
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
      .catch(() => {
        setError("Cart load nahi hua");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity < 1) return;
    setError("");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ quantity }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Quantity update nahi hui");
      return;
    }
    fetchCart();
  };

  const removeItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    fetchCart();
  };

  const total = items.reduce(
    (sum, item) => sum + (item.variant.product.price + item.variant.extraPrice) * item.quantity,
    0
  );

  if (loading) return <p className="page muted">Loading...</p>;

  return (
    <div className="page">
      <h1>Your cart</h1>
      {error && <p className="error-text">{error}</p>}

      {items.length === 0 && (
        <div>
          <p className="muted" style={{ marginBottom: 16 }}>
            Cart khaali hai.
          </p>
          <button onClick={() => router.push("/")}>Shop pe jao</button>
        </div>
      )}

      {items.map((item) => {
        const unit = item.variant.product.price + item.variant.extraPrice;
        const img = item.variant.product.imageUrls?.[0];
        return (
          <div key={item.id} className="line-item">
            {img ? (
              <img src={img} alt="" className="line-thumb" />
            ) : (
              <div className="line-thumb" />
            )}
            <div className="line-info">
              <p style={{ fontWeight: 600 }}>{item.variant.product.name}</p>
              <p className="muted">
                {[item.variant.size, item.variant.color].filter(Boolean).join(" · ")}
              </p>
              <p>{money(unit)}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="qty">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <div style={{ marginTop: 8 }}>
                <button className="btn-small btn-danger" onClick={() => removeItem(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {items.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <div className="row" style={{ marginBottom: 18 }}>
            <h2 style={{ margin: 0 }}>Total</h2>
            <h2 style={{ margin: 0 }}>{money(total)}</h2>
          </div>
          <button className="btn-primary" onClick={() => router.push("/checkout")}>
            Checkout
          </button>
        </div>
      )}
    </div>
  );
}