import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCOBYsUO6MhHCnOQfrd3yXY1MHEN_Wkc9g",
  authDomain: "royelcart-77453.firebaseapp.com",
  projectId: "royelcart-77453",
  storageBucket: "royelcart-77453.firebasestorage.app",
  messagingSenderId: "88462338404",
  appId: "1:88462338404:web:c7b7564ce0318b9bc3f271",
  measurementId: "G-320KTFKY19",
};

const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Firestore
export const db = getFirestore(app);

// Firebase Storage
export const storage = getStorage(app);

export default app;