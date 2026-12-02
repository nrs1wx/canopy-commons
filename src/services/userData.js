import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { db } from './firestoreClient';

function requireDatabase() {
  if (!db) throw new Error('Connect Firebase to save your personal restoration data.');
  return db;
}

function userCollection(uid, name) {
  if (!uid) throw new Error('Sign in to access your personal workspace.');
  return collection(requireDatabase(), 'users', uid, name);
}

export async function createProfile(uid, profile) {
  await setDoc(doc(requireDatabase(), 'users', uid), { ...profile, createdAt: serverTimestamp() }, { merge: true });
}

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(requireDatabase(), 'users', uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function updateUserProfile(uid, fields) {
  return updateDoc(doc(requireDatabase(), 'users', uid), { ...fields, updatedAt: serverTimestamp() });
}

export async function listRecords(uid, collectionName) {
  const snapshot = await getDocs(userCollection(uid, collectionName));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}

export async function createRecord(uid, collectionName, record) {
  const reference = await addDoc(userCollection(uid, collectionName), { ...record, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return { id: reference.id, ...record };
}

export async function updateRecord(uid, collectionName, id, fields) {
  await updateDoc(doc(userCollection(uid, collectionName), id), { ...fields, updatedAt: serverTimestamp() });
  return { id, ...fields };
}

export async function deleteRecord(uid, collectionName, id) {
  await deleteDoc(doc(userCollection(uid, collectionName), id));
}

export async function getFavoriteIds(uid) {
  const snapshot = await getDoc(doc(requireDatabase(), 'users', uid, 'private', 'preferences'));
  return snapshot.exists() ? (snapshot.data().favoriteIds || []) : [];
}

export async function writeFavoriteIds(uid, favoriteIds) {
  await setDoc(doc(requireDatabase(), 'users', uid, 'private', 'preferences'), { favoriteIds, updatedAt: serverTimestamp() }, { merge: true });
}
