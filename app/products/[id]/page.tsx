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

const money = (n: number) => "₹" + n.toLocaleString("en-IN");
const sizeKey = (v: Variant) => v.size || "";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [msg, setMsg] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const loadReviews = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/product/${params.id}`)
      .then((res) => res.json())
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((data: Product) => {
        setProduct(data);
        const first = data.variants.find((v) => v.stock > 0) || data.variants[0];
        if (first) setVariantId(first.id);
        setLoading(false);
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
    loadReviews();
  }, [params.id]);

  const getToken = () => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    return token;
  };

  const handleExpired = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const addToCart = async () => {
    setMsg("");
    const token = getToken();
    if (!token || !variantId) return;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ variantId, quantity: 1 }),
    });
    if (res.status === 401) return handleExpired();
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Cart me add nahi hua");
      return;
    }
    router.push("/cart");
  };

  const addToWishlist = async () => {
    setMsg("");
    const token = getToken();
    if (!token || !product) return;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.status === 401) return handleExpired();
    setMsg(res.ok ? "Wishlist me add ho gaya" : "Wishlist me add nahi hua");
  };

  const submitReview = async () => {
    setReviewMsg("");
    const token = getToken();
    if (!token || !product) return;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId: product.id, rating, comment }),
    });
    if (res.status === 401) return handleExpired();
    const data = await res.json();
    if (!res.ok) {
      setReviewMsg(data.error || "Review nahi gaya");
      return;
    }
    setComment("");
    setReviewMsg("Review save ho gaya");
    loadReviews();
  };

  if (loading) return <p className="page muted">Loading...</p>;
  if (notFound || !product) {
    return (
      <div className="page">
        <p>Product nahi mila.</p>
      </div>
    );
  }

  const variants = product.variants;
  const current = variants.find((v) => v.id === variantId) || null;
  const sizes = Array.from(new Set(variants.map(sizeKey)));
  const currentSize = current ? sizeKey(current) : "";
  const sameSize = variants.filter((v) => sizeKey(v) === currentSize);
  const unitPrice = product.price + (current?.extraPrice || 0);
  const images = product.imageUrls || [];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const pickSize = (s: string) => {
    const match =
      variants.find((v) => sizeKey(v) === s && v.stock > 0) ||
      variants.find((v) => sizeKey(v) === s);
    if (match) setVariantId(match.id);
  };

  return (
    <div className="page">
      <button className="btn-small" onClick={() => router.push("/")} style={{ marginBottom: 24 }}>
        ← Back
      </button>

      <div className="detail-grid">
        <div>
          {images.length > 0 ? (
            <img className="detail-main-img" src={images[activeImage]} alt={product.name} />
          ) : (
            <div
              className="detail-main-img"
              style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <span className="pcard-empty">K</span>
            </div>
          )}
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((url, i) => (
                <img
                  key={url}
                  src={url}
                  alt=""
                  className={i === activeImage ? "active" : ""}
                  onClick={() => setActiveImage(i)}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          {product.category && <p className="pcard-cat">{product.category}</p>}
          <h1>{product.name}</h1>

          {reviews.length > 0 && (
            <p>
              <span className="stars">
                {"★".repeat(Math.round(avg))}
                {"☆".repeat(5 - Math.round(avg))}
              </span>{" "}
              <span className="muted">
                {avg.toFixed(1)} ({reviews.length})
              </span>
            </p>
          )}

          <p className="price-big">{money(unitPrice)}</p>
          <p style={{ marginBottom: 22 }}>{product.description}</p>

          {variants.length === 0 && <p className="stock-out">Abhi available nahi hai</p>}

          {sizes.some((s) => s) && (
            <>
              <span className="label">Size</span>
              <div className="chips">
                {sizes.map((s) => (
                  <button
                    key={s || "none"}
                    className={`chip ${s === currentSize ? "active" : ""}`}
                    disabled={!variants.some((v) => sizeKey(v) === s && v.stock > 0)}
                    onClick={() => pickSize(s)}
                  >
                    {s || "Standard"}
                  </button>
                ))}
              </div>
            </>
          )}

          {sameSize.some((v) => v.color) && (
            <>
              <span className="label">Color</span>
              <div className="chips">
                {sameSize.map((v) => (
                  <button
                    key={v.id}
                    className={`chip ${v.id === variantId ? "active" : ""}`}
                    disabled={v.stock === 0}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.color || "Standard"}
                  </button>
                ))}
              </div>
            </>
          )}

          {current &&
            (current.stock === 0 ? (
              <p className="stock-out">Out of stock</p>
            ) : current.stock <= 5 ? (
              <p className="stock-low">Sirf {current.stock} bacha hai</p>
            ) : (
              <p className="stock-ok">In stock</p>
            ))}

          {msg && <p className="ok-text">{msg}</p>}

          <button
            className="btn-primary"
            disabled={!current || current.stock === 0}
            onClick={addToCart}
          >
            Add to cart
          </button>
          <button className="btn-outline" style={{ marginTop: 10 }} onClick={addToWishlist}>
            ♥ Add to wishlist
          </button>
        </div>
      </div>

      <hr className="divider" style={{ margin: "48px 0 28px" }} />

      <h2>Reviews</h2>
      {reviews.length === 0 && <p className="muted">Abhi koi review nahi hai.</p>}
      {reviews.map((r) => (
        <div key={r.id} className="review">
          <strong>{r.userName}</strong>{" "}
          <span className="stars">
            {"★".repeat(r.rating)}
            {"☆".repeat(5 - r.rating)}
          </span>
          {r.comment && <p style={{ margin: "4px 0 0" }}>{r.comment}</p>}
        </div>
      ))}

      <div className="panel" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 12 }}>Apna review likho</h3>
        <label className="label">Rating</label>
        <select
          className="field"
          value={rating}
          onChange={(e) => setRating(parseInt(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} star
            </option>
          ))}
        </select>
        <textarea
          className="field"
          placeholder="Kaisa laga product?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        {reviewMsg && <p className="ok-text">{reviewMsg}</p>}
        <button className="btn-primary" onClick={submitReview}>
          Review submit karo
        </button>
      </div>
    </div>
  );
}