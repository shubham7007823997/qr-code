import admin from "firebase-admin";
import { env } from "./env.js";

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey
    }),
    storageBucket: env.firebase.storageBucket
  });
}

export const db = admin.firestore();
export const auth = admin.auth();
export const bucket = env.firebase.storageBucket ? admin.storage().bucket() : undefined;
export const FieldValue = admin.firestore.FieldValue;
