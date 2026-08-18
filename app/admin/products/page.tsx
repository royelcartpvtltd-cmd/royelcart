"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";

type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice: number;
  image: string;
  rating: number;
  discount: number;
  category: string;
  stock: number;
  description: string;
  featured: boolean;
  createdAt?: any;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  // ==========================================
  // LOAD PRODUCTS
  // ==========================================

  useEffect(() => {
    setLoading(true);
    setError("");

    const productsRef = collection(
      db,
      "products"
    );

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const productList: Product[] =
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,

              name:
                data.name || "",

              price:
                Number(data.price) || 0,

              oldPrice:
                Number(data.oldPrice) || 0,

              image:
                data.image || "",

              rating:
                Number(data.rating) || 0,

              discount:
                Number(data.discount) || 0,

              category:
                data.category || "Uncategorized",

              stock:
                Number(data.stock) || 0,

              description:
                data.description || "",

              featured:
                Boolean(data.featured),

              createdAt:
                data.createdAt,
            };
          });

        // Newest products first
        productList.sort((a, b) => {
          const aTime =
            a.createdAt?.toMillis?.() || 0;

          const bTime =
            b.createdAt?.toMillis?.() || 0;

          return bTime - aTime;
        });

        setProducts(productList);
        setLoading(false);
      },
      (firebaseError) => {
        console.error(
          "Products Error:",
          firebaseError
        );

        setError(
          "Unable to load products. Please check Firebase permissions."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categories = useMemo(() => {
    const categorySet = new Set<string>();

    products.forEach((product) => {
      if (product.category) {
        categorySet.add(product.category);
      }
    });

    return Array.from(categorySet).sort();
  }, [products]);

  // ==========================================
  // FILTER
  // ==========================================

  const filteredProducts = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !searchText ||
        product.name
          .toLowerCase()
          .includes(searchText) ||
        product.category
          .toLowerCase()
          .includes(searchText) ||
        product.description
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      return (
        matchesSearch &&
        matchesCategory
      );
    });
  }, [
    products,
    search,
    categoryFilter,
  ]);

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleDelete = async (
    product: Product
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(product.id);

      await deleteDoc(
        doc(db, "products", product.id)
      );

      alert(
        "✅ Product deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error
      );

      alert(
        "❌ Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // FEATURED TOGGLE
  // ==========================================

  const toggleFeatured = async (
    product: Product
  ) => {
    try {
      setUpdatingId(product.id);

      await updateDoc(
        doc(db, "products", product.id),
        {
          featured: !product.featured,
        }
      );
    } catch (error) {
      console.error(
        "Featured update error:",
        error
      );

      alert(
        "❌ Failed to update featured status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // STOCK UPDATE
  // ==========================================

  const updateStock = async (
    product: Product
  ) => {
    const value = window.prompt(
      `Enter new stock for "${product.name}":`,
      String(product.stock)
    );

    if (value === null) {
      return;
    }

    const newStock = Number(value);

    if (
      !Number.isFinite(newStock) ||
      newStock < 0
    ) {
      alert(
        "❌ Please enter a valid stock number."
      );

      return;
    }

    try {
      setUpdatingId(product.id);

      await updateDoc(
        doc(db, "products", product.id),
        {
          stock: Math.floor(newStock),
        }
      );

      alert(
        "✅ Stock updated successfully."
      );
    } catch (error) {
      console.error(
        "Stock update error:",
        error
      );

      alert(
        "❌ Failed to update stock."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalProducts =
    products.length;

  const totalStock =
    products.reduce(
      (sum, product) =>
        sum + Number(product.stock || 0),
      0
    );

  const featuredProducts =
    products.filter(
      (product) => product.featured
    ).length;

  const outOfStock =
    products.filter(
      (product) =>
        Number(product.stock) <= 0
    ).length;

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center">

          <div className="text-6xl mb-5">
            🛍️
          </div>

          <h1 className="text-2xl font-bold">
            Loading Products...
          </h1>

          <p className="text-gray-500 mt-2">
            Please wait...
          </p>

        </div>

      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>

          <h1 className="text-4xl font-bold">
            🛍️ Product Management
          </h1>

          <p className="text-gray-600 mt-2">
            Manage all products in your RoyelCart store.
          </p>

        </div>

        <Link
          href="/admin/products/add"
          className="bg-yellow-500 hover:bg-yellow-400 text-black px-6 py-3 rounded-xl font-bold text-center transition"
        >
          ➕ Add New Product
        </Link>

      </div>

      {/* ======================================
          ERROR
      ====================================== */}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-8">
          ❌ {error}
        </div>
      )}

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

        {/* TOTAL */}

        <div className="bg-white shadow-lg rounded-2xl p-6 border-l-4 border-gray-900">

          <p className="text-gray-500">
            Total Products
          </p>

          <p className="text-4xl font-bold mt-2">
            {totalProducts}
          </p>

        </div>

        {/* STOCK */}

        <div className="bg-blue-50 shadow-lg rounded-2xl p-6 border-l-4 border-blue-500">

          <p className="text-blue-700">
            Total Stock
          </p>

          <p className="text-4xl font-bold mt-2">
            {totalStock}
          </p>

        </div>

        {/* FEATURED */}

        <div className="bg-yellow-50 shadow-lg rounded-2xl p-6 border-l-4 border-yellow-500">

          <p className="text-yellow-700">
            Featured Products
          </p>

          <p className="text-4xl font-bold mt-2">
            {featuredProducts}
          </p>

        </div>

        {/* OUT OF STOCK */}

        <div className="bg-red-50 shadow-lg rounded-2xl p-6 border-l-4 border-red-500">

          <p className="text-red-700">
            Out of Stock
          </p>

          <p className="text-4xl font-bold mt-2">
            {outOfStock}
          </p>

        </div>

      </div>

      {/* ======================================
          SEARCH + FILTER
      ====================================== */}

      <div className="bg-white shadow-lg rounded-2xl p-6 mb-8">

        <h2 className="text-xl font-bold mb-5">
          🔎 Search & Filter Products
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search product or category..."
            className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-yellow-400"
          />

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(
                e.target.value
              )
            }
            className="w-full border rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-yellow-400"
          >

            <option value="All">
              All Categories
            </option>

            {categories.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              )
            )}

          </select>

        </div>

        <p className="text-gray-500 mt-4">
          Showing{" "}
          <strong>
            {filteredProducts.length}
          </strong>{" "}
          of{" "}
          <strong>
            {products.length}
          </strong>{" "}
          products
        </p>

      </div>

      {/* ======================================
          EMPTY
      ====================================== */}

      {filteredProducts.length === 0 ? (

        <div className="bg-white shadow-lg rounded-2xl p-12 text-center">

          <div className="text-6xl mb-5">
            🛍️
          </div>

          <h2 className="text-2xl font-bold">
            No Products Found
          </h2>

          <p className="text-gray-500 mt-2">
            Add a new product or change your search.
          </p>

          <Link
            href="/admin/products/add"
            className="inline-block mt-6 bg-yellow-500 hover:bg-yellow-400 px-6 py-3 rounded-xl font-bold"
          >
            ➕ Add Product
          </Link>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {filteredProducts.map(
            (product) => (

              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden border hover:shadow-xl transition"
              >

                {/* IMAGE */}

                <div className="relative bg-gray-100">

                  {product.image ? (

                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-64 object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display =
                          "none";
                      }}
                    />

                  ) : (

                    <div className="w-full h-64 flex items-center justify-center text-6xl">
                      🛍️
                    </div>

                  )}

                  {/* DISCOUNT */}

                  {product.discount > 0 && (
                    <span className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                      -{product.discount}%
                    </span>
                  )}

                  {/* FEATURED */}

                  {product.featured && (
                    <span className="absolute top-3 right-3 bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">
                      ⭐ Featured
                    </span>
                  )}

                </div>

                {/* CONTENT */}

                <div className="p-5">

                  <div className="flex justify-between gap-3">

                    <h2 className="text-xl font-bold">
                      {product.name}
                    </h2>

                  </div>

                  <p className="text-sm text-gray-500 mt-1">
                    📂 {product.category}
                  </p>

                  {/* PRICE */}

                  <div className="flex items-center gap-3 mt-4">

                    <span className="text-2xl font-bold text-green-600">
                      ₹{product.price}
                    </span>

                    {product.oldPrice > 0 && (
                      <span className="text-gray-400 line-through">
                        ₹{product.oldPrice}
                      </span>
                    )}

                  </div>

                  {/* RATING */}

                  <div className="mt-3">
                    ⭐{" "}
                    <strong>
                      {product.rating.toFixed(1)}
                    </strong>
                  </div>

                  {/* STOCK */}

                  <div className="mt-3">

                    {product.stock > 0 ? (

                      <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
                        📦 Stock: {product.stock}
                      </span>

                    ) : (

                      <span className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
                        ❌ Out of Stock
                      </span>

                    )}

                  </div>

                  {/* ACTIONS */}

                  <div className="grid grid-cols-2 gap-3 mt-5">

                    <Link
                      href={`/admin/products/edit/${product.id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-center font-bold transition"
                    >
                      ✏️ Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(product)
                      }
                      disabled={
                        deletingId ===
                        product.id
                      }
                      className="bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl py-3 font-bold transition"
                    >
                      {deletingId ===
                      product.id
                        ? "Deleting..."
                        : "🗑️ Delete"}
                    </button>

                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3">

                    <button
                      type="button"
                      onClick={() =>
                        toggleFeatured(product)
                      }
                      disabled={
                        updatingId ===
                        product.id
                      }
                      className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-xl py-3 font-bold transition"
                    >
                      {product.featured
                        ? "⭐ Unfeature"
                        : "☆ Feature"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStock(product)
                      }
                      disabled={
                        updatingId ===
                        product.id
                      }
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl py-3 font-bold transition"
                    >
                      📦 Stock
                    </button>

                  </div>

                  {/* ID */}

                  <p className="text-xs text-gray-400 mt-4 break-all">
                    ID: {product.id}
                  </p>

                </div>

              </div>

            )
          )}

        </div>

      )}

    </main>
  );
}