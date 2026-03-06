
// REFERENCE: This file is provided as an example for creating indexes.
// Students must add a similar index for the Book collection as required in the exam.
/* import { getClientPromise } from "@/lib/mongodb";

export async function ensureIndexes() {
  const client = await getClientPromise();
  const db = client.db("<your-database>");
  const userCollection = db.collection("<user-collection>");
  await userCollection.createIndex({ username: 1 }, { unique: true });
  await userCollection.createIndex({ email: 1 }, { unique: true });
} */

import { getClientPromise } from "../lib/mongodb";

export async function ensureIndexes() {
  const client = await getClientPromise();
  // MongoDB database for the application
  const db = client.db("wad-01");

  // User collection indexes
  const userCollection = db.collection("user");
  await userCollection.createIndex({ username: 1 }, { unique: true });
  await userCollection.createIndex({ email: 1 }, { unique: true });

  // Book collection indexes for faster searching
  const bookCollection = db.collection("books");
  await bookCollection.createIndex({ title: 1 });
  await bookCollection.createIndex({ author: 1 });

  // Borrowing request collection indexes
  const borrowCollection = db.collection("borrowing_requests");
  await borrowCollection.createIndex({ userId: 1 });
  await borrowCollection.createIndex({ status: 1 });
}