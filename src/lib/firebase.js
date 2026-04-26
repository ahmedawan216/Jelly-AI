// src/lib/firebase.js
// Replace the firebaseConfig values with your own from Firebase Console
// Firebase Console → Project Settings → Your apps → Web app → Config

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// ── Firestore helpers ──────────────────────────────────────────────

/**
 * Save a message to a conversation's subcollection.
 * Path: users/{uid}/conversations/{conversationId}/messages/{msgId}
 */
export async function saveMessage(uid, conversationId, message) {
  const ref = collection(
    db,
    "users",
    uid,
    "conversations",
    conversationId,
    "messages"
  );
  await addDoc(ref, {
    ...message,
    timestamp: serverTimestamp(),
  });
}

/**
 * Fetch all messages in a conversation, ordered by timestamp.
 */
export async function getMessages(uid, conversationId) {
  const ref = collection(
    db,
    "users",
    uid,
    "conversations",
    conversationId,
    "messages"
  );
  const q = query(ref, orderBy("timestamp", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Subscribe to messages in real time.
 */
export function subscribeToMessages(uid, conversationId, callback) {
  const ref = collection(
    db,
    "users",
    uid,
    "conversations",
    conversationId,
    "messages"
  );
  const q = query(ref, orderBy("timestamp", "asc"));
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(msgs);
  });
}

/**
 * Create or update a conversation document.
 */
export async function upsertConversation(uid, conversationId, data) {
  const ref = doc(db, "users", uid, "conversations", conversationId);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

/**
 * Fetch all conversations for a user, ordered by last update.
 */
export async function getConversations(uid) {
  const ref = collection(db, "users", uid, "conversations");
  const q = query(ref, orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Delete a conversation and all its messages.
 * (In production use a Cloud Function to delete subcollections.)
 */
export async function deleteConversation(uid, conversationId) {
  const ref = doc(db, "users", uid, "conversations", conversationId);
  await deleteDoc(ref);
}

export {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
};
