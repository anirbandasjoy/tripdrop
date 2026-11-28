import { ObjectId } from "mongodb";
import { getDb } from "@/db/client";

interface UserDoc {
  _id: ObjectId;
  name: string;
  email: string;
}

const toObjectId = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : null);

/** Resolves display names for user ids in one query (no N+1). Missing users map to "Removed user". */
export async function getUserNames(ids: string[]) {
  const unique = [...new Set(ids)];
  const objectIds = unique.map(toObjectId).filter((id): id is ObjectId => id !== null);
  const docs = objectIds.length
    ? await getDb()
        .collection<UserDoc>("user")
        .find({ _id: { $in: objectIds } }, { projection: { name: 1 } })
        .toArray()
    : [];
  const names = new Map(docs.map((doc) => [doc._id.toHexString(), doc.name]));
  return (id: string) => names.get(id) ?? "Removed user";
}

/** Uploads per user (active photos), for the user management page. */
export async function countUploadsByUser(now = new Date()) {
  const rows = await getDb()
    .collection("photos")
    .aggregate<{ _id: string; count: number }>([
      { $match: { status: "ACTIVE", expiresAt: { $gt: now } } },
      { $group: { _id: "$uploadedBy", count: { $sum: 1 } } },
    ])
    .toArray();
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
}
