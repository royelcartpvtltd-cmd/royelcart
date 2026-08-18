import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

export async function getProducts() {
  const snapshot = await getDocs(collection(db, "products"));

  const products = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return products;
}