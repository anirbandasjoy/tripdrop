"use client";

import { CloudUpload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { collectDroppedFiles, type FileGroup } from "@/features/uploads/lib/collect-files";

const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");

/** Drop photos or whole folders anywhere in the app, like a cloud drive. */
export function GlobalDropOverlay({
  targetLabel,
  onGroups,
}: {
  targetLabel: string;
  onGroups: (groups: FileGroup[]) => void;
}) {
  const [active, setActive] = useState(false);
  const depth = useRef(0);
  const onGroupsRef = useRef(onGroups);
  useEffect(() => {
    onGroupsRef.current = onGroups;
  }, [onGroups]);

  useEffect(() => {
    const onEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth.current += 1;
      setActive(true);
    };
    const onOver = (event: DragEvent) => {
      if (hasFiles(event)) event.preventDefault();
    };
    const onLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setActive(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event) || !event.dataTransfer) return;
      event.preventDefault();
      depth.current = 0;
      setActive(false);
      void collectDroppedFiles(event.dataTransfer).then((groups) => onGroupsRef.current(groups));
    };
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  if (!active) return null;
  return (
    <div
      className="bg-primary/10 pointer-events-none fixed inset-0 z-[60] flex items-end justify-center p-6 backdrop-blur-[2px] md:items-center"
      role="presentation"
    >
      <div className="border-primary absolute inset-3 rounded-3xl border-2 border-dashed" />
      <div className="bg-primary text-primary-foreground relative flex items-center gap-3 rounded-2xl px-5 py-4 shadow-xl">
        <CloudUpload className="size-6" aria-hidden="true" />
        <div>
          <p className="font-semibold">Drop to upload</p>
          <p className="text-sm opacity-90">Into {targetLabel} · folders become albums</p>
        </div>
      </div>
    </div>
  );
}
