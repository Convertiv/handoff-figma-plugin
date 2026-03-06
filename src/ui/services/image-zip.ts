import JSZip from 'jszip';

export interface ZipImageEntry {
  filename: string;
  bytes: Uint8Array;
}

export async function buildImageZip(images: ZipImageEntry[]): Promise<Blob> {
  const zip = new JSZip();
  const imagesFolder = zip.folder('images');

  for (const { filename, bytes } of images) {
    imagesFolder!.file(filename, bytes);
  }

  return zip.generateAsync({ type: 'blob' });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
