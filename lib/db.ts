import { MongoClient, Db } from "mongodb";

// One source of truth: the full connection string in MONGODB_URI, trimmed.
// No USER/PASS fallback, so nothing else can inject a different credential.
const uri = process.env.MONGODB_URI?.trim();
const dbName = process.env.MONGODB_DB?.trim() || "berth";

if (!uri) throw new Error("MONGODB_URI is not set");

declare global {
  // eslint-disable-next-line no-var
  var _berthClient: Promise<MongoClient> | undefined;
}

export async function db(): Promise<Db> {
  if (!global._berthClient) {
    global._berthClient = new MongoClient(uri as string).connect();
  }
  const client = await global._berthClient;
  return client.db(dbName);
}
