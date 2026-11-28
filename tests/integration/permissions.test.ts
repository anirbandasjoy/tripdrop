import { describe, expect, it } from "vitest";
import { photosCollection } from "@/db/collections";
import { createAlbum, deleteAlbum, updateAlbum } from "@/features/albums/services/album-mutations";
import { deletePhotos, listPhotos } from "@/features/photos/services/photo-service";
import { ACTOR, ADMIN, MEMBER, OTHER_USER, setupTestDatabase, uploadTestPhoto } from "../support/integration-helpers";

setupTestDatabase();

const OTHER = { userId: OTHER_USER, isSuperAdmin: false };

describe("role-based permissions", () => {
  it("members delete only their own photos; others are skipped or forbidden", async () => {
    const mine = await uploadTestPhoto("mine.png", 1);
    const theirs = await uploadTestPhoto("theirs.png", 2);
    await photosCollection().updateOne({ _id: theirs.photo.id }, { $set: { uploadedBy: OTHER_USER } });

    await expect(deletePhotos({ ids: [theirs.photo.id] }, MEMBER)).rejects.toMatchObject({ status: 403 });
    const result = await deletePhotos({ ids: [mine.photo.id, theirs.photo.id] }, MEMBER);
    expect(result).toEqual({ deleted: 1, skipped: 1 });
    expect(await photosCollection().findOne({ _id: theirs.photo.id })).toMatchObject({ status: "ACTIVE" });
  });

  it("the super admin can delete anyone's photos", async () => {
    const { photo } = await uploadTestPhoto("x.png", 3);
    await photosCollection().updateOne({ _id: photo.id }, { $set: { uploadedBy: OTHER_USER } });
    expect(await deletePhotos({ ids: [photo.id] }, ADMIN)).toEqual({ deleted: 1, skipped: 0 });
  });

  it("'My uploads' filter only returns the viewer's photos", async () => {
    await uploadTestPhoto("a.png", 1);
    const other = await uploadTestPhoto("b.png", 2);
    await photosCollection().updateOne({ _id: other.photo.id }, { $set: { uploadedBy: OTHER_USER } });
    const page = await listPhotos({ limit: 10, expiry: "all", sort: "newest", mine: "1" }, ACTOR);
    expect(page.items.map((item) => item.filename)).toEqual(["a.png"]);
    expect(page.items[0].uploaderName).toBe("Removed user");
  });

  it("only the album creator or super admin can change an album; deleting its photos is admin-only", async () => {
    const album = await createAlbum({ name: "Trip", description: null }, ACTOR);
    await expect(updateAlbum(album.id, { name: "Hacked" }, OTHER)).rejects.toMatchObject({ status: 403 });
    await expect(updateAlbum(album.id, { name: "Renamed" }, MEMBER)).resolves.toMatchObject({ name: "Renamed" });
    await expect(deleteAlbum(album.id, true, MEMBER)).rejects.toMatchObject({ status: 403 });
    await expect(deleteAlbum(album.id, false, MEMBER)).resolves.toEqual({ photosDeleted: 0 });
  });
});
