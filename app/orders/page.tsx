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

const money = (n: number) => "₹" + n.toLocaleString("en-IN");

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
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p className="page muted">Loading...</p>;

  return (
    <div className="page">
      <h1>My orders</h1>

      {orders.length === 0 && <p className="muted">Abhi koi order nahi hai.</p>}

      {orders.map((order) => (
        <div key={order.id} className="panel" style={{ marginBottom: 18 }}>
          <div className="row">
            <strong>Order #{order.id.slice(0, 8)}</strong>
            <span className={`badge badge-${order.status}`}>{order.status}</span>
          </div>
          <p className="muted" style={{ marginBottom: 10 }}>
            {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </p>

          {order.items.map((item) => (
            <div key={item.id} className="row" style={{ padding: "4px 0" }}>
              <span>
                {item.productName}{" "}
                <span className="muted">
                  {[item.size, item.color].filter(Boolean).join(" · ")} x{item.quantity}
                </span>
              </span>
              <span>{money(item.price * item.quantity)}</span>
            </div>
          ))}

          <hr className="divider" />
          <div className="row">
            <strong>Total</strong>
            <strong>{money(order.total)}</strong>
          </div>
          <p className="muted" style={{ marginTop: 8 }}>
            Address: {order.address}
          </p>
        </div>
      ))}
    </div>
  );
}