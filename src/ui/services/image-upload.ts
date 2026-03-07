import { uploadAsset, AssetUploadResult } from './handoff-api';
import { HandoffProjectGrant } from '../../common/types';

export interface ImageUploadResult {
  url: string;
  filename: string;
}

/**
 * Upload an image to the Handoff platform using a project-scoped fp_ token.
 * Delegates to the new /api/figma-plugin/projects/{projectId}/assets/upload endpoint.
 */
export async function uploadImage(
  projectId: string,
  grant: HandoffProjectGrant,
  imageBytes: Uint8Array,
  filename: string,
  mimeType: string
): Promise<ImageUploadResult> {
  const result: AssetUploadResult = await uploadAsset(
    projectId,
    grant.token,
    imageBytes,
    filename,
    mimeType
  );
  return { url: result.url, filename };
}

/**
 * Returns true if at least one connected project grant exists.
 */
export function isServiceConfigured(
  connectedProjects: Record<string, HandoffProjectGrant>
): boolean {
  return Object.keys(connectedProjects ?? {}).length > 0;
}

/**
 * Pick the first available project grant (for single-project workflows).
 */
export function getDefaultGrant(
  connectedProjects: Record<string, HandoffProjectGrant>
): { projectId: string; grant: HandoffProjectGrant } | null {
  const entries = Object.entries(connectedProjects ?? {});
  if (entries.length === 0) return null;
  const [projectId, grant] = entries[0];
  return { projectId, grant };
}
