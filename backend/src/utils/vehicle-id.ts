import { db } from "../config/firebase.js";

const COUNTER_DOC = "vehicleCounter";

export const nextVehicleId = async (): Promise<string> => {
  const ref = db.collection("counters").doc(COUNTER_DOC);

  const next = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists ? Number(snapshot.data()?.value ?? 10000) : 10000;
    const value = current + 1;
    transaction.set(ref, { value }, { merge: true });
    return value;
  });

  return `VH${next}`;
};
