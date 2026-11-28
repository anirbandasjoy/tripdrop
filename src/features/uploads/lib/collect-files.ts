"use client";

/** A group of dropped files; dropped folders become their own group (and album). */
export interface FileGroup {
  folderName: string | null;
  files: File[];
}

const readEntries = (reader: FileSystemDirectoryReader) =>
  new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
const entryFile = (entry: FileSystemFileEntry) => new Promise<File>((resolve, reject) => entry.file(resolve, reject));
const isFile = (entry: FileSystemEntry): entry is FileSystemFileEntry => entry.isFile;
const isDirectory = (entry: FileSystemEntry): entry is FileSystemDirectoryEntry => entry.isDirectory;

async function walk(entry: FileSystemEntry, out: File[]): Promise<void> {
  if (isFile(entry)) {
    if (!entry.name.startsWith(".")) out.push(await entryFile(entry));
    return;
  }
  if (!isDirectory(entry)) return;
  const reader = entry.createReader();
  // readEntries returns results in chunks; keep reading until it returns an empty batch.
  for (let batch = await readEntries(reader); batch.length; batch = await readEntries(reader)) {
    for (const child of batch) await walk(child, out);
  }
}

/** Reads files and (recursively) folders from a drop event, Drive-style. */
export async function collectDroppedFiles(transfer: DataTransfer): Promise<FileGroup[]> {
  const entries = Array.from(transfer.items)
    .filter((item) => item.kind === "file")
    .map((item) => item.webkitGetAsEntry?.() ?? null);
  if (entries.some((entry) => entry === null)) return [{ folderName: null, files: Array.from(transfer.files) }];
  const loose: File[] = [];
  const groups: FileGroup[] = [];
  for (const entry of entries) {
    if (!entry) continue;
    if (isDirectory(entry)) {
      const files: File[] = [];
      await walk(entry, files);
      groups.push({ folderName: entry.name, files });
    } else {
      await walk(entry, loose);
    }
  }
  return loose.length ? [{ folderName: null, files: loose }, ...groups] : groups;
}

/** Groups files picked with <input webkitdirectory> by their top-level folder. */
export function groupPickedFolder(files: File[]): FileGroup[] {
  const groups = new Map<string, File[]>();
  for (const file of files) {
    const folder = file.webkitRelativePath.split("/")[0] || "Uploaded folder";
    groups.set(folder, [...(groups.get(folder) ?? []), file]);
  }
  return [...groups].map(([folderName, grouped]) => ({ folderName, files: grouped }));
}
