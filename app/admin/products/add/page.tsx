"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

import { db, storage } from "../../../firebase/firebase";

export default function AddProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [rating, setRating] = useState("5");
  const [discount, setDiscount] = useState("0");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("0");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==============================
  // IMAGE SELECT
  // ==============================

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setError("");

    const file = e.target.files?.[0];

    if (!file) return;

    // Only images
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    // Maximum 5 MB
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setImageFile(file);

    // Local preview
    const previewUrl = URL.createObjectURL(file);
    setImage(previewUrl);
  };

  // ==============================
  // SUBMIT
  // ==============================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    // ==============================
    // VALIDATION
    // ==============================

    if (!name.trim()) {
      setError("Please enter product name.");
      return;
    }

    if (!price || Number(price) <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!category.trim()) {
      setError("Please enter product category.");
      return;
    }

    if (Number(stock) < 0) {
      setError("Stock cannot be negative.");
      return;
    }

    if (Number(discount) < 0 || Number(discount) > 100) {
      setError("Discount must be between 0 and 100.");
      return;
    }

    if (Number(rating) < 0 || Number(rating) > 5) {
      setError("Rating must be between 0 and 5.");
      return;
    }

    if (!imageFile) {
      setError("Please select a product image.");
      return;
    }

    try {
      setLoading(true);

      // ==============================
      // UPLOAD IMAGE TO FIREBASE STORAGE
      // ==============================

      const fileExtension =
        imageFile.name.split(".").pop() || "jpg";

      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExtension}`;

      const storageRef = ref(
        storage,
        `products/${fileName}`
      );

      await uploadBytes(storageRef, imageFile);

      // Get public download URL
      const imageUrl = await getDownloadURL(storageRef);

      // ==============================
      // ADD PRODUCT TO FIRESTORE
      // ==============================

      await addDoc(collection(db, "products"), {
        name: name.trim(),

        price: Number(price),

        oldPrice: Number(oldPrice) || 0,

        image: imageUrl,

        rating: Number(rating) || 0,

        discount: Number(discount) || 0,

        category: category.trim(),

        stock: Number(stock) || 0,

        description: description.trim(),

        featured: featured,

        createdAt: serverTimestamp(),
      });

      alert("✅ Product added successfully!");

      router.push("/admin/products");
    } catch (error) {
      console.error("Add Product Error:", error);

      setError(
        "Failed to add product. Please check Firebase Storage and Firestore permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-6 lg:p-10">

      {/* ==============================
          HEADER
      ============================== */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

        <div>
          <h1 className="text-3xl lg:text-4xl font-bold">
            ➕ Add New Product
          </h1>

          <p className="text-gray-500 mt-2">
            Add a new product to your RoyelCart store.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-3 rounded-xl font-bold text-center"
        >
          ← Back to Products
        </Link>

      </div>

      {/* ==============================
          ERROR
      ============================== */}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-8">
          ❌ {error}
        </div>
      )}

      {/* ==============================
          FORM
      ============================== */}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl p-6 lg:p-8"
      >

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* PRODUCT NAME */}

          <div className="lg:col-span-2">
            <label
              htmlFor="product-name"
              className="block font-bold mb-2"
            >
              Product Name *
            </label>

            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: Premium Sneakers"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* PRICE */}

          <div>
            <label
              htmlFor="price"
              className="block font-bold mb-2"
            >
              Selling Price *
            </label>

            <input
              id="price"
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="999"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* OLD PRICE */}

          <div>
            <label
              htmlFor="old-price"
              className="block font-bold mb-2"
            >
              Old Price
            </label>

            <input
              id="old-price"
              type="number"
              min="0"
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              placeholder="1499"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* CATEGORY */}

          <div>
            <label
              htmlFor="category"
              className="block font-bold mb-2"
            >
              Category *
            </label>

            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Fashion / Gadgets / Home"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* STOCK */}

          <div>
            <label
              htmlFor="stock"
              className="block font-bold mb-2"
            >
              Stock
            </label>

            <input
              id="stock"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="100"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* RATING */}

          <div>
            <label
              htmlFor="rating"
              className="block font-bold mb-2"
            >
              Rating
            </label>

            <input
              id="rating"
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              placeholder="4.9"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* DISCOUNT */}

          <div>
            <label
              htmlFor="discount"
              className="block font-bold mb-2"
            >
              Discount (%)
            </label>

            <input
              id="discount"
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="30"
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 disabled:bg-gray-100"
            />
          </div>

          {/* PRODUCT IMAGE UPLOAD */}

          <div className="lg:col-span-2">

            <label
              htmlFor="image"
              className="block font-bold mb-2"
            >
              Product Image *
            </label>

            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={loading}
              className="w-full border rounded-xl p-3 bg-gray-50 cursor-pointer disabled:bg-gray-100"
            />

            <p className="text-sm text-gray-500 mt-2">
              Upload JPG, JPEG, PNG, WEBP or other image files. Maximum size: 5MB.
            </p>

          </div>

          {/* DESCRIPTION */}

          <div className="lg:col-span-2">

            <label
              htmlFor="description"
              className="block font-bold mb-2"
            >
              Product Description
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="Write product description..."
              rows={6}
              disabled={loading}
              className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400 resize-none disabled:bg-gray-100"
            />

          </div>

          {/* FEATURED */}

          <div className="lg:col-span-2">

            <label className="flex items-center gap-3 cursor-pointer">

              <input
                type="checkbox"
                checked={featured}
                onChange={(e) =>
                  setFeatured(e.target.checked)
                }
                disabled={loading}
                className="w-5 h-5"
              />

              <span className="font-bold">
                ⭐ Featured Product
              </span>

            </label>

            <p className="text-sm text-gray-500 mt-1 ml-8">
              Featured products can be highlighted on your store.
            </p>

          </div>

        </div>

        {/* ==============================
            IMAGE PREVIEW
        ============================== */}

        {image && (
          <div className="mt-8 border-t pt-8">

            <h2 className="text-xl font-bold mb-4">
              🖼️ Image Preview
            </h2>

            <img
              src={image}
              alt="Product Preview"
              className="w-full max-w-md h-64 object-cover rounded-xl border"
            />

          </div>
        )}

        {/* ==============================
            BUTTONS
        ============================== */}

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row gap-4">

          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-400 disabled:cursor-not-allowed text-black rounded-xl py-4 font-bold text-lg transition"
          >
            {loading
              ? "⏳ Uploading & Adding Product..."
              : "✅ Add Product"}
          </button>

          <Link
            href="/admin/products"
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-xl py-4 font-bold text-lg text-center transition"
          >
            Cancel
          </Link>

        </div>

      </form>

    </main>
  );
}