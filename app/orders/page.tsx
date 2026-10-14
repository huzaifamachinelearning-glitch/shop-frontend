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
  createdAt: string;
  items: OrderItem[];
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/my-orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h1>My orders</h1>

      {orders.length === 0 && <p>Abhi koi order nahi hai</p>}

      {orders.map((order) => (
        <div
          key={order.id}
          style={{ border: "1px solid #ccc", borderRadius: 8, padding: 14, marginBottom: 16 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>Order #{order.id.slice(0, 8)}</strong>
            <span>{order.status}</span>
          </div>
          <p style={{ fontSize: 13, color: "#666" }}>
            {new Date(order.createdAt).toLocaleDateString()}
          </p>

          {order.items.map((item) => (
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

          <p style={{ marginTop: 8 }}>
            <strong>Total: ₹{order.total.toFixed(2)}</strong>
          </p>
          <p style={{ fontSize: 13 }}>Address: {order.address}</p>
        </div>
      ))}
    </div>
  );
}