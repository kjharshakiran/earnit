import { config } from "dotenv";
import readline from "node:readline/promises";
import bcrypt from "bcryptjs";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

config({ path: ".env.local" });

function initAdmin() {
  const existing = getApps();
  if (existing.length) return existing[0];
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

async function upsertUser(
  db: FirebaseFirestore.Firestore,
  where: { role: string; name?: string },
  data: Record<string, unknown>,
) {
  let query = db.collection("users").where("role", "==", where.role);
  if (where.name) query = query.where("name", "==", where.name);
  const snap = await query.limit(1).get();

  if (snap.empty) {
    await db.collection("users").add({ role: where.role, name: where.name, ...data });
  } else {
    await snap.docs[0].ref.update(data);
  }
}

async function main() {
  const db = getFirestore(initAdmin());
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log("Seeding EarnIt — set up two parent accounts and the kid's PIN.\n");

  const parent1Name = (await rl.question("First parent's name: ")).trim();
  const parent1Password = await rl.question(`Password for ${parent1Name}: `);
  const parent2Name = (await rl.question("Second parent's name: ")).trim();
  const parent2Password = await rl.question(`Password for ${parent2Name}: `);
  const kidName = (await rl.question("Kid's name: ")).trim();
  let kidPin = "";
  while (!/^\d{4,6}$/.test(kidPin)) {
    kidPin = await rl.question(`PIN for ${kidName} (4-6 digits): `);
  }
  rl.close();

  const [parent1Hash, parent2Hash, pinHash] = await Promise.all([
    bcrypt.hash(parent1Password, 10),
    bcrypt.hash(parent2Password, 10),
    bcrypt.hash(kidPin, 10),
  ]);

  await upsertUser(db, { role: "parent", name: parent1Name }, { passwordHash: parent1Hash });
  await upsertUser(db, { role: "parent", name: parent2Name }, { passwordHash: parent2Hash });
  await upsertUser(db, { role: "kid", name: kidName }, { pinHash });

  console.log(`\nDone. ${parent1Name}, ${parent2Name}, and ${kidName} accounts are ready.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
