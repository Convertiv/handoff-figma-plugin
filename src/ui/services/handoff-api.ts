/**
 * Handoff Platform API client for the Figma plugin.
 *
 * The base URL defaults to https://platform.handoff.com but can be overridden
 * at build time by setting the HANDOFF_BASE_URL environment variable. This
 * allows local development against a local service instance:
 *
 *   HANDOFF_BASE_URL=http://localhost:3000 yarn build:watch
 *   # or simply:
 *   yarn build:watch:local
 *
 * The plugin authenticates with project-scoped `fp_` Bearer tokens obtained
 * via the device-code OAuth flow.
 */

declare const __HANDOFF_BASE_URL__: string;
export const HANDOFF_BASE_URL: string = __HANDOFF_BASE_URL__;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DeviceCodeResponse {
  deviceCode: string;
  userCode: string;
  verificationUrl: string;
  expiresIn: number;
  interval: number;
}

export interface TokenPendingResponse {
  status: 'pending';
}

export interface TokenApprovedResponse {
  status: 'approved';
  token: string;
  /** 'user' for user-level tokens. A project-scoped token is obtained by calling connectProject(). */
  type: 'user';
  user: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

export interface ConnectProjectResponse {
  token: string;
  projectId: string;
  projectName: string;
  siteUrl?: string | null;
}

export type TokenPollResponse = TokenPendingResponse | TokenApprovedResponse;

export interface HandoffProject {
  id: string;
  name: string;
  slug: string;
  orgId: string;
}

export interface HandoffComponent {
  id: string;
  name: string;
  slug: string;
  configJson: Record<string, unknown>;
  pluginMeta: Record<string, unknown> | null;
  sortOrder: number;
  figmaComponentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HandoffPattern {
  id: string;
  name: string;
  slug: string;
  configJson: Record<string, unknown>;
  pluginMeta: Record<string, unknown> | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface FigmaComponentLink {
  id: string;
  figmaNodeId: string;
  figmaKey: string | null;
  name: string;
  linkedComponent: { id: string; name: string; slug: string } | null;
}

export interface AssetUploadResult {
  url: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function apiUrl(path: string): string {
  return `${HANDOFF_BASE_URL}${path}`;
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.error ?? message;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

// ─── Auth: Device code flow ───────────────────────────────────────────────────

/**
 * Step 1: Plugin initiates the device-code flow (user authentication only — no project required).
 * Returns a short user code + verification URL to show the user.
 * After the user approves, poll with pollForToken() to get a user-level token.
 * Then call listProjects() + connectProject() to link a specific project.
 */
export async function initiateDeviceCode(): Promise<DeviceCodeResponse> {
  const res = await fetch(apiUrl('/api/figma-plugin/auth/device'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  return handleResponse<DeviceCodeResponse>(res);
}

/**
 * Step 2: Plugin polls this until status changes from "pending" to "approved".
 * On approval, the response contains the fp_ token and project info.
 */
export async function pollForToken(deviceCode: string): Promise<TokenPollResponse> {
  const res = await fetch(apiUrl('/api/figma-plugin/auth/token'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ deviceCode }),
  });
  // 410 = expired, surface as a thrown error
  if (res.status === 410) {
    throw new Error('expired_token');
  }
  return handleResponse<TokenPollResponse>(res);
}

/**
 * Revoke the stored fp_ token for a project (disconnect).
 */
export async function revokeToken(token: string): Promise<void> {
  await fetch(apiUrl('/api/figma-plugin/auth/revoke'), {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
}

/**
 * Exchange a user-level token for a project-scoped token.
 * Call this after the user selects a project from the list returned by listProjects().
 * The returned project-scoped token is what gets stored in handoffConnectedProjects.
 */
export async function connectProject(
  projectId: string,
  userToken: string
): Promise<ConnectProjectResponse> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/connect`), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });
  return handleResponse<ConnectProjectResponse>(res);
}

// ─── Projects ─────────────────────────────────────────────────────────────────

/**
 * List all Handoff projects the token owner has access to.
 * Uses the token of any connected project (not project-scoped).
 */
export async function listProjects(token: string): Promise<HandoffProject[]> {
  const res = await fetch(apiUrl('/api/figma-plugin/projects'), {
    headers: authHeaders(token),
  });
  return handleResponse<HandoffProject[]>(res);
}

// ─── Components ───────────────────────────────────────────────────────────────

export async function listComponents(projectId: string, token: string): Promise<HandoffComponent[]> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/components`), {
    headers: authHeaders(token),
  });
  return handleResponse<HandoffComponent[]>(res);
}

export async function getComponent(projectId: string, componentId: string, token: string): Promise<HandoffComponent> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/components/${componentId}`), {
    headers: authHeaders(token),
  });
  return handleResponse<HandoffComponent>(res);
}

export interface PushComponentBody {
  name: string;
  configJs: string;
  figmaNodeId?: string;
}

export async function pushComponent(
  projectId: string,
  token: string,
  body: PushComponentBody
): Promise<HandoffComponent> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/components`), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<HandoffComponent>(res);
}

export async function updateComponent(
  projectId: string,
  componentId: string,
  token: string,
  body: Partial<PushComponentBody>
): Promise<HandoffComponent> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/components/${componentId}`), {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<HandoffComponent>(res);
}

export async function updateComponentPluginMeta(
  projectId: string,
  componentId: string,
  token: string,
  pluginMeta: Record<string, unknown>
): Promise<{ id: string; pluginMeta: Record<string, unknown>; updatedAt: string }> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/components/${componentId}/plugin-meta`), {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ pluginMeta }),
  });
  return handleResponse(res);
}

// ─── Patterns ─────────────────────────────────────────────────────────────────

export async function listPatterns(projectId: string, token: string): Promise<HandoffPattern[]> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/patterns`), {
    headers: authHeaders(token),
  });
  return handleResponse<HandoffPattern[]>(res);
}

export interface PushPatternBody {
  name: string;
  configJs: string;
}

export async function pushPattern(
  projectId: string,
  token: string,
  body: PushPatternBody
): Promise<HandoffPattern> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/patterns`), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<HandoffPattern>(res);
}

export async function updatePattern(
  projectId: string,
  patternId: string,
  token: string,
  body: Partial<PushPatternBody>
): Promise<HandoffPattern> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/patterns/${patternId}`), {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<HandoffPattern>(res);
}

export async function updatePatternPluginMeta(
  projectId: string,
  patternId: string,
  token: string,
  pluginMeta: Record<string, unknown>
): Promise<{ id: string; pluginMeta: Record<string, unknown>; updatedAt: string }> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/patterns/${patternId}/plugin-meta`), {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ pluginMeta }),
  });
  return handleResponse(res);
}

// ─── Figma component linking ───────────────────────────────────────────────────

export async function listFigmaComponents(projectId: string, token: string): Promise<FigmaComponentLink[]> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/figma-components`), {
    headers: authHeaders(token),
  });
  return handleResponse<FigmaComponentLink[]>(res);
}

export async function linkFigmaComponent(
  projectId: string,
  token: string,
  body: { figmaNodeId: string; componentId: string; figmaKey?: string; name?: string }
): Promise<{ figmaComponent: FigmaComponentLink; componentId: string }> {
  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/figma-components/link`), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

// ─── Asset upload ─────────────────────────────────────────────────────────────

/**
 * Upload an image asset to S3 via the platform.
 * This replaces the old /api/v1/assets/upload endpoint.
 */
export async function uploadAsset(
  projectId: string,
  token: string,
  imageBytes: Uint8Array,
  filename: string,
  mimeType: string
): Promise<AssetUploadResult> {
  const blob = new Blob([imageBytes.buffer as ArrayBuffer], { type: mimeType });
  const formData = new FormData();
  formData.append('file', blob, filename);

  const res = await fetch(apiUrl(`/api/figma-plugin/projects/${projectId}/assets/upload`), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      // Do NOT set Content-Type — browser sets it with the multipart boundary
    },
    body: formData,
  });
  return handleResponse<AssetUploadResult>(res);
}
