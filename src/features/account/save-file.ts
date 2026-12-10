/** Saves a file the page fetched, as a download with this name. */
export function saveFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Let the click start the download before the URL goes.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
