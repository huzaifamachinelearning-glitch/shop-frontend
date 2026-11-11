"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: string;
  quantity: number;
  variant: {
    size: string | null;
    color: string | null;
    extraPrice: number;
    product: { name: string; price: number };
  };
};

const money = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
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
      .catch(() => setLoading(false));
  }, []);

  const subtotal = items.reduce(
    (sum, item) => sum + (item.variant.product.price + item.variant.extraPrice) * item.quantity,
    0
  );
  const discount = (subtotal * discountPercent) / 100;
  const total = subtotal - discount;

  const applyCoupon = async () => {
    setCouponMsg("");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/validate-coupon`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ code: couponCode }),
    });
    const data = await res.json();

    if (!res.ok) {
      setCouponMsg(data.error || "Invalid coupon");
      setDiscountPercent(0);
      return;
    }
    setDiscountPercent(data.discountPercent);
    setCouponMsg(`${data.discountPercent}% discount lag gaya`);
  };

  const placeOrder = async () => {
    setError("");
    if (!address.trim() || !phone.trim()) {
      setError("Address aur phone number zaroori hai");
      return;
    }

    setPlacing(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({
          address,
          phone,
          couponCode: discountPercent > 0 ? couponCode : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Order place nahi hua");
        setPlacing(false);
        return;
      }
      router.push("/orders");
    } catch {
      setError("Server se connect nahi ho paya");
      setPlacing(false);
    }
  };

  if (loading) return <p className="page muted">Loading...</p>;

  if (items.length === 0) {
    return (
      <div className="page">
        <h1>Checkout</h1>
        <p className="muted" style={{ marginBottom: 16 }}>
          Cart khaali hai, pehle kuch add karo.
        </p>
        <button onClick={() => router.push("/")}>Shop pe jao</button>
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: 620 }}>
      <h1>Checkout</h1>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 10 }}>Order summary</h3>
        {items.map((item) => (
          <div key={item.id} className="row" style={{ padding: "6px 0" }}>
            <span>
              {item.variant.product.name}{" "}
              <span className="muted">
                {[item.variant.size, item.variant.color].filter(Boolean).join(" · ")} x{item.quantity}
              </span>
            </span>
            <span>
              {money((item.variant.product.price + item.variant.extraPrice) * item.quantity)}
            </span>
          </div>
        ))}

        <hr className="divider" />

        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            className="field"
            style={{ marginBottom: 0, flex: 1 }}
            placeholder="Coupon code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
          />
          <button onClick={applyCoupon}>Apply</button>
        </div>
        {couponMsg && <p className="muted" style={{ marginTop: 8 }}>{couponMsg}</p>}

        <hr className="divider" />

        <div className="row">
          <span className="muted">Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        {discountPercent > 0 && (
          <div className="row">
            <span className="muted">Discount</span>
            <span>-{money(discount)}</span>
          </div>
        )}
        <div className="row" style={{ marginTop: 8 }}>
          <h2 style={{ margin: 0 }}>Total</h2>
          <h2 style={{ margin: 0 }}>{money(total)}</h2>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 12 }}>Delivery details</h3>
        <label className="label">Poora address</label>
        <textarea
          className="field"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <label className="label">Phone number</label>
        <input
          type="tel"
          className="field"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        {error && <p className="error-text">{error}</p>}
        <button className="btn-primary" onClick={placeOrder} disabled={placing}>
          {placing ? "Placing order..." : "Place order (Cash on Delivery)"}
        </button>
      </div>
    </div>
  );
}