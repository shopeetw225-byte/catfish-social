import { zipSync } from "fflate";

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const buf = new ArrayBuffer(binary.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i++) view[i] = binary.charCodeAt(i);
  return buf;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

export function downloadImage(base64: string, filename: string) {
  const blob = new Blob([base64ToArrayBuffer(base64)], { type: "image/png" });
  downloadBlob(blob, filename);
}

export function downloadZip(
  files: Record<string, string>,
  zipFilename: string
) {
  const entries: Record<string, Uint8Array> = {};
  for (const [name, base64] of Object.entries(files)) {
    entries[name] = new Uint8Array(base64ToArrayBuffer(base64));
  }
  // level 0 = store only, PNGs are already compressed
  const zipped = zipSync(entries, { level: 0 });
  const blob = new Blob([zipped.buffer as ArrayBuffer], {
    type: "application/zip",
  });
  downloadBlob(blob, zipFilename);
}
