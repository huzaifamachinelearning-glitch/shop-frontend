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
    };
  };
};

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
      .then((res) => res.json())
      .then((data) => {
        setItems(data);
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
    const token = getToken();
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity }),
    });
    fetchCart();
  };

  const removeItem = async (id: string) => {
    const token = getToken();
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchCart();
  };

  const total = items.reduce((sum, item) => {
    const price = item.variant.product.price + item.variant.extraPrice;
    return sum + price * item.quantity;
  }, 0);

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h1>Cart</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {items.length === 0 && <p>Cart khaali hai</p>}

      {items.map((item) => (
        <div
          key={item.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #ddd",
            padding: "12px 0",
          }}
        >
          <div>
            <p style={{ fontWeight: "bold" }}>{item.variant.product.name}</p>
            <p style={{ fontSize: 13, color: "#666" }}>
              {item.variant.size} {item.variant.color}
            </p>
            <p>₹{item.variant.product.price + item.variant.extraPrice}</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
            <span>{item.quantity}</span>
            <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
            <button onClick={() => removeItem(item.id)} style={{ marginLeft: 10, color: "red" }}>
              Remove
            </button>
          </div>
        </div>
      ))}

      {items.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h2>Total: ₹{total.toFixed(2)}</h2>
          <button
            onClick={() => router.push("/checkout")}
            style={{ padding: "12px 20px", width: "100%" }}
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
}