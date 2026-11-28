import { describe, expect, it } from "vitest";
import { photosCollection } from "@/db/collections";
import { getAlbum, listAlbums } from "@/features/albums/services/album-service";
import { createAlbum, deleteAlbum, updateAlbum } from "@/features/albums/services/album-mutations";
import { deletePhotos, listPhotos } from "@/features/photos/services/photo-service";
import { ACTOR, ADMIN, uploadTestPhoto, setupTestDatabase } from "../support/integration-helpers";

setupTestDatabase();

describe("albums", () => {
  it("supports create, search, rename and stats", async () => {
    const album = await createAlbum({ name: "Cox's Bazar Tour", description: null }, ACTOR);
    await uploadTestPhoto("a.png", 1, album.id);
    await uploadTestPhoto("b.png", 2, album.id);
    const detail = await getAlbum(album.id);
    expect(detail).toMatchObject({ photoCount: 2, name: "Cox's Bazar Tour" });
    expect(detail.coverPhotoId).not.toBeNull();
    expect(await listAlbums("bazar")).toHaveLength(1);
    expect(await listAlbums("picnic")).toHaveLength(0);
    expect(await updateAlbum(album.id, { name: "Weekend Trip" }, ADMIN)).toMatchObject({
      name: "Weekend Trip",
      photoCount: 2,
    });
  });

  it("keeps photos when deleting an album without deleting photos", async () => {
    const album = await createAlbum({ name: "Friends Meetup", description: null }, ACTOR);
    const { photo } = await uploadTestPhoto("keep.png", 1, album.id);
    expect(await deleteAlbum(album.id, false, ADMIN)).toEqual({ photosDeleted: 0 });
    expect(await photosCollection().findOne({ _id: photo.id })).toMatchObject({ status: "ACTIVE", albumId: null });
  });

  it("deletes photos when explicitly requested", async () => {
    const album = await createAlbum({ name: "University Picnic", description: null }, ACTOR);
    await uploadTestPhoto("x.png", 1, album.id);
    expect(await deleteAlbum(album.id, true, ADMIN)).toEqual({ photosDeleted: 1 });
    expect((await listPhotos({ limit: 10, expiry: "all", sort: "newest" })).items).toHaveLength(0);
  });
});

describe("photo selection and deletion", () => {
  it("paginates with cursors and deletes 'all matching except' selections", async () => {
    for (let i = 0; i < 5; i += 1) await uploadTestPhoto(`trip-${i}.png`, i + 1);
    const first = await listPhotos({ limit: 2, expiry: "all", sort: "name" });
    expect(first.total).toBe(5);
    expect(first.items.map((item) => item.filename)).toEqual(["trip-0.png", "trip-1.png"]);
    const second = await listPhotos({ limit: 2, expiry: "all", sort: "name", cursor: first.nextCursor! });
    expect(second.items.map((item) => item.filename)).toEqual(["trip-2.png", "trip-3.png"]);
    const keep = first.items[0].id;
    const result = await deletePhotos(
      { all: true, filter: { expiry: "all", sort: "newest" }, excludeIds: [keep] },
      ADMIN,
    );
    expect(result.deleted).toBe(4);
    const remaining = await listPhotos({ limit: 10, expiry: "all", sort: "newest" });
    expect(remaining.items.map((item) => item.id)).toEqual([keep]);
  });
});
