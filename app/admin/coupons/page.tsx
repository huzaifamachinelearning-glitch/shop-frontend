"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Coupon = {
  id: string;
  code: string;
  discountPercent: number;
  validTill: string;
};

export default function AdminCouponsPage() {
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [validTill, setValidTill] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => localStorage.getItem("token");

  const loadCoupons = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => res.json())
      .then((data) => setCoupons(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }
    loadCoupons();
  }, []);

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ code, discountPercent: discount, validTill }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Coupon nahi bana");
      return;
    }

    setSuccess("Coupon ban gaya");
    setCode("");
    setDiscount("");
    setValidTill("");
    loadCoupons();
  };

  const deleteCoupon = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    loadCoupons();
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>Coupons</h1>

      <form onSubmit={createCoupon} style={{ marginBottom: 30 }}>
        <input
          type="text"
          placeholder="Code (jaise DIWALI20)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 10, padding: 8 }}
        />
        <input
          type="number"
          placeholder="Discount % (1 se 90)"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 10, padding: 8 }}
        />
        <label style={{ fontSize: 13 }}>Kab tak valid:</label>
        <input
          type="date"
          value={validTill}
          onChange={(e) => setValidTill(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 10, padding: 8 }}
        />
        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}
        <button type="submit" style={{ padding: 10, width: "100%" }}>
          Coupon banao
        </button>
      </form>

      <h2>Saare coupons</h2>
      {coupons.length === 0 && <p>Abhi koi coupon nahi hai</p>}
      {coupons.map((c) => (
        <div
          key={c.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #ddd",
            padding: "10px 0",
          }}
        >
          <div>
            <strong>{c.code}</strong> - {c.discountPercent}% off
            <p style={{ fontSize: 13, color: "#666", margin: 0 }}>
              Valid till: {new Date(c.validTill).toLocaleDateString()}
            </p>
          </div>
          <button onClick={() => deleteCoupon(c.id)} style={{ color: "red" }}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}