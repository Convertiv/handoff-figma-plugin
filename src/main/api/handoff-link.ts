/**
 * Helpers for persisting the mapping between a Figma node and a Handoff
 * component/project using `node.sharedPluginData`.
 *
 * The namespace `handoff_platform` is scoped to this plugin and is readable
 * by all plugins that know the namespace (Figma convention).
 */

const NAMESPACE = 'handoff_platform';
const KEY_COMPONENT_ID = 'componentId';
const KEY_PROJECT_ID = 'projectId';

export interface HandoffNodeLink {
  componentId: string | null;
  projectId: string | null;
}

// ─── Component ID ─────────────────────────────────────────────────────────────

export function getHandoffComponentId(node: BaseNode): string | null {
  const value = node.getSharedPluginData(NAMESPACE, KEY_COMPONENT_ID);
  return value || null;
}

export function setHandoffComponentId(node: BaseNode, id: string): void {
  node.setSharedPluginData(NAMESPACE, KEY_COMPONENT_ID, id);
}

export function clearHandoffComponentId(node: BaseNode): void {
  node.setSharedPluginData(NAMESPACE, KEY_COMPONENT_ID, '');
}

// ─── Project ID ───────────────────────────────────────────────────────────────

export function getHandoffProjectId(node: BaseNode): string | null {
  const value = node.getSharedPluginData(NAMESPACE, KEY_PROJECT_ID);
  return value || null;
}

export function setHandoffProjectId(node: BaseNode, id: string): void {
  node.setSharedPluginData(NAMESPACE, KEY_PROJECT_ID, id);
}

// ─── Combined link ────────────────────────────────────────────────────────────

export function getHandoffNodeLink(node: BaseNode): HandoffNodeLink {
  return {
    componentId: getHandoffComponentId(node),
    projectId: getHandoffProjectId(node),
  };
}

export function setHandoffNodeLink(node: BaseNode, projectId: string, componentId: string): void {
  setHandoffProjectId(node, projectId);
  setHandoffComponentId(node, componentId);
}

export function clearHandoffNodeLink(node: BaseNode): void {
  clearHandoffComponentId(node);
  node.setSharedPluginData(NAMESPACE, KEY_PROJECT_ID, '');
}
