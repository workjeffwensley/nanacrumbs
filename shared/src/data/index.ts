import { isFirebaseConfigured } from "../firebase/client";
import { firestoreDb } from "./firestore";
import { localDb } from "./local";

export type DataApi = typeof firestoreDb;

export const data: DataApi = (isFirebaseConfigured ? firestoreDb : localDb) as DataApi;

export const demoMode = !isFirebaseConfigured;
export { localDb };
