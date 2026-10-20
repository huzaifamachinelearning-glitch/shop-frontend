"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  stock: number;
  extraPrice: number;
};

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrls: string[];
  variants: Variant[];
};

type Review = {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
 
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        if (data.variants.length > 0) setSelectedVariant(data.variants[0].id);
        setLoading(false);
      })
      .catch(() => {
        setError("Product nahi mila");
        setLoading(false);
      });
  }, [params.id]);
 
  const addToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ variantId: selectedVariant, quantity: 1 }),
    });
    router.push("/cart");
  };
 
  const addToWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token || !product) {
      router.push("/login");
      return;
    }
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: product.id }),
    });
    alert("Wishlist me add ho gaya");
  };
 
  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (error || !product)
    return <p style={{ padding: 20 }}>{error || "Product nahi mila"}</p>;
 
  const hasImages = product.imageUrls && product.imageUrls.length > 0;
 
  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <button onClick={() => router.push("/")} style={{ marginBottom: 20 }}>
        ← Back
      </button>
 
      {hasImages && (
        <div style={{ marginBottom: 20 }}>
          <img
            src={product.imageUrls[activeImage]}
            alt={product.name}
            style={{
              width: "100%",
              maxHeight: 420,
              objectFit: "contain",
              borderRadius: 8,
              background: "#f7f7f7",
            }}
          />
          {product.imageUrls.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {product.imageUrls.map((url, i) => (
                <img
                  key={url}
                  src={url}
                  alt=""
                  onClick={() => setActiveImage(i)}
                  style={{
                    width: 64,
                    height: 64,
                    objectFit: "cover",
                    borderRadius: 6,
                    cursor: "pointer",
                    border: i === activeImage ? "2px solid #000" : "1px solid #ccc",
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
 
      <h1>{product.name}</h1>
      <p style={{ color: "#555" }}>{product.category}</p>
      <p style={{ fontSize: 22, fontWeight: "bold" }}>₹{product.price}</p>
      <p>{product.description}</p>
 
      <h3>Variant select karo</h3>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {product.variants.map((v) => (
          <button
            key={v.id}
            onClick={() => setSelectedVariant(v.id)}
            disabled={v.stock === 0}
            style={{
              padding: "8px 14px",
              border: selectedVariant === v.id ? "2px solid #000" : "1px solid #ccc",
              background: v.stock === 0 ? "#eee" : "#fff",
              cursor: v.stock === 0 ? "not-allowed" : "pointer",
            }}
          >
            {v.size || ""} {v.color || ""} {v.stock === 0 ? "(out of stock)" : ""}
          </button>
        ))}
      </div>
 
      <button
        disabled={!selectedVariant}
        style={{ marginTop: 20, padding: "12px 20px", width: "100%" }}
        onClick={addToCart}
      >
        Add to cart
      </button>
 
      <button
        style={{ marginTop: 10, padding: "12px 20px", width: "100%" }}
        onClick={addToWishlist}
      >
        ♥ Add to wishlist
      </button>
    </div>
  );
}