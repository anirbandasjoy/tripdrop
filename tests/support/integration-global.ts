import { MongoClient } from "mongodb";

/** Drops every throwaway integration database once the run finishes (including late background writes). */
export async function teardown() {
  const client = new MongoClient(process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017");
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const { databases } = await client.db("admin").admin().listDatabases();
    for (const { name } of databases) {
      if (name.startsWith("tripdrop_test_")) await client.db(name).dropDatabase();
    }
  } finally {
    await client.close();
  }
}
