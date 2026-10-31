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
    product: {
      name: string;
      price: number;
    };
  };
};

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

  const subtotal = items.reduce((sum, item) => {
    const price = item.variant.product.price + item.variant.extraPrice;
    return sum + price * item.quantity;
  }, 0);

  const discount = (subtotal * discountPercent) / 100;
  const total = subtotal - discount;

  const applyCoupon = async () => {
    setCouponMsg("");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/validate-coupon`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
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
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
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
    } catch (err) {
      setError("Server se connect nahi ho paya");
      setPlacing(false);
    }
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
        <h1>Checkout</h1>
        <p>Cart khaali hai, pehle kuch add karo.</p>
        <button onClick={() => router.push("/")} style={{ marginTop: 12 }}>
          Shop pe jao
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>Checkout</h1>

      <h3>Order summary</h3>
      {items.map((item) => (
        <div
          key={item.id}
          style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}
        >
          <span>
            {item.variant.product.name} {item.variant.size} x{item.quantity}
          </span>
          <span>
            ₹{(item.variant.product.price + item.variant.extraPrice) * item.quantity}
          </span>
        </div>
      ))}

      <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
        <input
          type="text"
          placeholder="Coupon code"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button onClick={applyCoupon}>Apply</button>
      </div>
      {couponMsg && <p style={{ fontSize: 13 }}>{couponMsg}</p>}

      <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
      {discountPercent > 0 && <p>Discount: -₹{discount.toFixed(2)}</p>}
      <h2>Total: ₹{total.toFixed(2)}</h2>

      <h3 style={{ marginTop: 20 }}>Delivery details</h3>
      <textarea
        placeholder="Poora address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 10, padding: 8 }}
      />
      <input
        type="tel"
        placeholder="Phone number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 10, padding: 8 }}
      />

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button
        onClick={placeOrder}
        disabled={placing}
        style={{ padding: "12px 20px", width: "100%" }}
      >
        {placing ? "Placing order..." : "Place order (Cash on Delivery)"}
      </button>
    </div>
  );
}