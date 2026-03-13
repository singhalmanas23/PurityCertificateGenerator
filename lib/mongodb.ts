import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI || "";

let clientPromise: Promise<MongoClient> | null = null;

function getClientPromise(): Promise<MongoClient> {
  if (!uri) throw new Error('Missing environment variable: "MONGODB_URI"');
  if (!clientPromise) {
    clientPromise = new MongoClient(uri).connect();
  }
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const c = await getClientPromise();
  return c.db("purity_cert");
}
