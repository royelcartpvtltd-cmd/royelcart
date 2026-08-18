"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../../../firebase/firebase";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId =
    typeof params.id === "string"
      ? params.id
      : "";

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [image, setImage] = useState("");
  const [rating, setRating] = useState("5");
  const [discount, setDiscount] = useState("0");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("0");
  const [description, setDescription] =
    useState("");
  const [featured, setFeatured] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  // ==========================================
  // LOAD PRODUCT
  // ==========================================

  useEffect(() => {
    if (!productId) {
      return;
    }

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const productRef = doc(
          db,
          "products",
          productId
        );

        const productSnap =
          await getDoc(productRef);

        if (!productSnap.exists()) {
          setError(
            "Product not found."
          );

          return;
        }

        const data =
          productSnap.data();

        setName(
          data.name || ""
        );

        setPrice(
          String(data.price || "")
        );

        setOldPrice(
          String(data.oldPrice || "")
        );

        setImage(
          data.image || ""
        );

        setRating(
          String(data.rating ?? 5)
        );

        setDiscount(
          String(data.discount ?? 0)
        );

        setCategory(
          data.category || ""
        );

        setStock(
          String(data.stock ?? 0)
        );

        setDescription(
          data.description || ""
        );

        setFeatured(
          Boolean(data.featured)
        );

      } catch (error) {
        console.error(
          "Load Product Error:",
          error
        );

        setError(
          "Failed to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();

  }, [productId]);

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!name.trim()) {
      setError(
        "Please enter product name."
      );
      return;
    }

    if (
      !price ||
      Number(price) <= 0
    ) {
      setError(
        "Please enter a valid price."
      );
      return;
    }

    if (!category.trim()) {
      setError(
        "Please enter product category."
      );
      return;
    }

    if (Number(stock) < 0) {
      setError(
        "Stock cannot be negative."
      );
      return;
    }

    try {
      setSaving(true);

      const productRef = doc(
        db,
        "products",
        productId
      );

      await updateDoc(
        productRef,
        {
          name: name.trim(),

          price:
            Number(price),

          oldPrice:
            Number(oldPrice) || 0,

          image:
            image.trim(),

          rating:
            Number(rating) || 0,

          discount:
            Number(discount) || 0,

          category:
            category.trim(),

          stock:
            Number(stock) || 0,

          description:
            description.trim(),

          featured,
        }
      );

      alert(
        "✅ Product updated successfully!"
      );

      router.push(
        "/admin/products"
      );

    } catch (error: any) {
      console.error(
        "Update Product Error:",
        error
      );

      setError(
        error?.message ||
          "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20">

        <div className="text-center">

          <div className="text-6xl mb-5">
            ⏳
          </div>

          <h1 className="text-2xl font-bold">
            Loading Product...
          </h1>

        </div>

      </main>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error && !name) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-20">

        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-8 text-center">

          <div className="text-5xl mb-4">
            ❌
          </div>

          <h1 className="text-2xl font-bold">
            {error}
          </h1>

          <Link
            href="/admin/products"
            className="inline-block mt-6 bg-gray-900 text-white px-6 py-3 rounded-xl font-bold"
          >
            ← Back to Products
          </Link>

        </div>

      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

        <div>

          <h1 className="text-4xl font-bold">
            ✏️ Edit Product
          </h1>

          <p className="text-gray-500 mt-2">
            Update your product information.
          </p>

        </div>

        <Link
          href="/admin/products"
          className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-3 rounded-xl font-bold text-center"
        >
          ← Back to Products
        </Link>

      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-8">
          ❌ {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl p-6 lg:p-8"
      >

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* NAME */}

          <div className="lg:col-span-2">

            <label className="block font-bold mb-2">
              Product Name *
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* PRICE */}

          <div>

            <label className="block font-bold mb-2">
              Selling Price *
            </label>

            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) =>
                setPrice(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* OLD PRICE */}

          <div>

            <label className="block font-bold mb-2">
              Old Price
            </label>

            <input
              type="number"
              min="0"
              value={oldPrice}
              onChange={(e) =>
                setOldPrice(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* CATEGORY */}

          <div>

            <label className="block font-bold mb-2">
              Category *
            </label>

            <input
              type="text"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* STOCK */}

          <div>

            <label className="block font-bold mb-2">
              Stock
            </label>

            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) =>
                setStock(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* RATING */}

          <div>

            <label className="block font-bold mb-2">
              Rating
            </label>

            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={rating}
              onChange={(e) =>
                setRating(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* DISCOUNT */}

          <div>

            <label className="block font-bold mb-2">
              Discount (%)
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) =>
                setDiscount(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* IMAGE */}

          <div className="lg:col-span-2">

            <label className="block font-bold mb-2">
              Product Image URL
            </label>

            <input
              type="url"
              value={image}
              onChange={(e) =>
                setImage(e.target.value)
              }
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
            />

          </div>

          {/* DESCRIPTION */}

          <div className="lg:col-span-2">

            <label className="block font-bold mb-2">
              Product Description
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              rows={6}
              disabled={saving}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
            />

          </div>

          {/* FEATURED */}

          <div className="lg:col-span-2">

            <label className="flex items-center gap-3 cursor-pointer">

              <input
                type="checkbox"
                checked={featured}
                onChange={(e) =>
                  setFeatured(
                    e.target.checked
                  )
                }
                disabled={saving}
                className="w-5 h-5"
              />

              <span className="font-bold">
                ⭐ Featured Product
              </span>

            </label>

          </div>

        </div>

        {/* IMAGE PREVIEW */}

        {image && (
          <div className="mt-8 border-t pt-8">

            <h2 className="text-xl font-bold mb-4">
              🖼️ Image Preview
            </h2>

            <img
              src={image}
              alt={name}
              className="w-full max-w-md h-64 object-cover rounded-xl border"
              onError={(e) => {
                e.currentTarget.style.display =
                  "none";
              }}
            />

          </div>
        )}

        {/* BUTTONS */}

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row gap-4">

          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 text-black rounded-xl py-4 font-bold text-lg transition"
          >
            {saving
              ? "⏳ Saving Changes..."
              : "💾 Save Changes"}
          </button>

          <Link
            href="/admin/products"
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-xl py-4 font-bold text-lg text-center"
          >
            Cancel
          </Link>

        </div>

      </form>

    </main>
  );
}