import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { meterUpload, readHead } from "@/features/uploads/services/upload-stream";
import { toStream } from "../support/images";

const consume = async (stream: NodeJS.ReadableStream) => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk as Buffer));
  return Buffer.concat(chunks);
};

describe("meterUpload", () => {
  it("re-assembles head + body byte-for-byte and hashes it", async () => {
    const data = Buffer.from(Array.from({ length: 10_000 }, (_, i) => i % 251));
    const reader = toStream(data, 700).getReader();
    const head = await readHead(reader, 4100);
    const metered = meterUpload(head, reader, 1_000_000);
    const output = await consume(metered.stream);
    expect(output.equals(data)).toBe(true);
    expect(metered.result()).toEqual({ bytes: data.length, checksum: createHash("sha256").update(data).digest("hex") });
  });

  it("aborts as soon as the size limit is exceeded", async () => {
    const reader = toStream(Buffer.alloc(5000), 1000).getReader();
    const metered = meterUpload(await readHead(reader, 100), reader, 2500);
    await expect(consume(metered.stream)).rejects.toMatchObject({ code: "PAYLOAD_TOO_LARGE" });
    expect(metered.failure()?.status).toBe(413);
  });

  it("readHead leaves the rest of the stream intact", async () => {
    const reader = toStream(Buffer.from("abcdefghij"), 3).getReader();
    expect((await readHead(reader, 4)).toString()).toBe("abcdef");
    reader.releaseLock();
  });
});
