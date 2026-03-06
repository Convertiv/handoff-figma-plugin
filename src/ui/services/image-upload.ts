export interface ImageUploadResult {
  url: string;
  filename: string;
}

export async function uploadImage(
  serviceUrl: string,
  apiKey: string,
  imageBytes: Uint8Array,
  filename: string,
  mimeType: string
): Promise<ImageUploadResult> {
  const blob = new Blob([imageBytes], { type: mimeType });
  const formData = new FormData();
  formData.append('file', blob, filename);

  const endpoint = serviceUrl.replace(/\/+$/, '') + '/api/v1/assets/upload';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Image upload failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();

  return {
    url: data.url || data.src || data.asset_url,
    filename,
  };
}

export function isServiceConfigured(serviceUrl: string, apiKey: string): boolean {
  return Boolean(serviceUrl && serviceUrl.trim() && apiKey && apiKey.trim());
}
