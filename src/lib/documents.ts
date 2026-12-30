export interface FileLike {
  name: string;
  size: number;
  type: string;
}

/** Human-readable file size for upload metadata (B / KB / MB). */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function describeFile(file: FileLike): string {
  return `${file.name} · ${formatFileSize(file.size)}${file.type ? ` · ${file.type}` : ""}`;
}

/** True when a stored fileUrl can be rendered as an inline image preview. */
export function isImagePreview(fileUrl: string): boolean {
  if (fileUrl.startsWith("data:image/")) return true;
  return /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(fileUrl);
}

/** True when a stored fileUrl looks like a data-URL (base64) payload. */
export function isDataUrl(fileUrl: string): boolean {
  return fileUrl.startsWith("data:");
}
