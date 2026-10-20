"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type OrderItem = {
  id: string;
  productName: string;
  size: string | null;
  color: string | null;
  price: number;
  quantity: number;
};

type Order = {
  id: string;
  total: number;
  status: string;
  address: string;
  phone: string;
  couponCode: string | null;
  createdAt: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
};

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("token");

  const loadOrders = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/admin/all`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Orders load nahi hue");
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }
    loadOrders();
  }, []);

  const changeStatus = async (id: string, status: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/admin/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ status }),
    });
    loadOrders();
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h1>Saare orders</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!error && orders.length === 0 && <p>Abhi koi order nahi aaya</p>}

      {orders.map((o) => (
        <div
          key={o.id}
          style={{ border: "1px solid #ccc", borderRadius: 8, padding: 14, marginBottom: 16 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <strong>Order #{o.id.slice(0, 8)}</strong>
            <select
              value={o.status}
              onChange={(e) => changeStatus(o.id, e.target.value)}
              style={{ padding: 6 }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: 13, color: "#666" }}>
            {new Date(o.createdAt).toLocaleString()}
          </p>

          <p>
            <strong>{o.userName}</strong> ({o.userEmail})
          </p>
          <p>Phone: {o.phone}</p>
          <p>Address: {o.address}</p>

          {o.items.map((item) => (
            <div
              key={item.id}
              style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}
            >
              <span>
                {item.productName} {item.size} {item.color} x{item.quantity}
              </span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}

          {o.couponCode && <p style={{ fontSize: 13 }}>Coupon: {o.couponCode}</p>}
          <p style={{ marginTop: 8 }}>
            <strong>Total: ₹{o.total.toFixed(2)}</strong>
          </p>
        </div>
      ))}
    </div>
  );
}