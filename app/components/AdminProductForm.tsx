"use client";

import { useState } from "react";
import { uploadImage } from "../lib/uploadImage";

type Props = {
  name: string;
  setName: (value: string) => void;

  price: string;
  setPrice: (value: string) => void;

  image: string;
  setImage: (value: string) => void;

  rating: string;
  setRating: (value: string) => void;

  discount: string;
  setDiscount: (value: string) => void;

  editing: boolean;
  onSubmit: () => void;
};

export default function AdminProductForm({
  name,
  setName,
  price,
  setPrice,
  image,
  setImage,
  rating,
  setRating,
  discount,
  setDiscount,
  editing,
  onSubmit,
}: Props) {
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!e.target.files?.length) return;

    try {
      setUploading(true);

      const url = await uploadImage(e.target.files[0]);

console.log("Image URL:", url);

if (!url) {
  alert("Image upload failed. No URL returned.");
  return;
}

setImage(url);

alert("✅ Image Uploaded Successfully");
    } catch (error) {
      console.error(error);
      alert("❌ Image Upload Failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">

      <h2 className="text-2xl font-bold">
        {editing ? "Update Product" : "Add Product"}
      </h2>

      <input
        type="text"
        placeholder="Product Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full border rounded-lg p-3"
      />

      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="w-full border rounded-lg p-3"
      />

      <div className="space-y-3">

        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="w-full border rounded-lg p-3"
        />

        {uploading && (
          <p className="text-blue-600 font-semibold">
            Uploading...
          </p>
        )}

        {image && (
          <img
            src={image}
            alt="Preview"
            className="w-40 h-40 object-cover rounded-lg border"
          />
        )}

      </div>

      <input
        type="number"
        placeholder="Rating"
        value={rating}
        onChange={(e) => setRating(e.target.value)}
        className="w-full border rounded-lg p-3"
      />

      <input
        type="number"
        placeholder="Discount"
        value={discount}
        onChange={(e) => setDiscount(e.target.value)}
        className="w-full border rounded-lg p-3"
      />

      <button
        onClick={onSubmit}
        disabled={uploading}
        className="w-full bg-yellow-500 hover:bg-yellow-400 rounded-lg py-3 font-bold disabled:bg-gray-400"
      >
        {editing ? "Update Product" : "Add Product"}
      </button>

    </div>
  );
}