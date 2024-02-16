import { IComponentSetMetadata } from "../types";

const pluginNamespace = "convertiv_handoff_app";

export function getParentComponentSetNode(node: BaseNode) {
  let parent = node.parent;

  while (parent) {
    if (parent.type === "COMPONENT_SET") {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function getPathRelativeToComponentSet(node: BaseNode): string {
  let path = "";
  let currentNode = node;

  while (
    currentNode &&
    currentNode.type !== "COMPONENT_SET" &&
    currentNode.parent
  ) {
    path = path !== "" ? ` > ${path}` : path;
    path =
      currentNode.parent.type === "COMPONENT_SET"
        ? `$${path}`
        : `${currentNode.type}[name="${currentNode.name}"]${path}`;
    currentNode = currentNode.parent;
  }

  return path;
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function setMetadata(nodeId: string, key: string, value: object) {
  // Create a unique key for each piece of metadata
  const metadataKey = `node_${nodeId}_${key}`;
  // Get the node by the given id
  const node = figma.getNodeById(nodeId);
  // Short circuit if node does not exist
  if (!node) {
    console.error(
      `Unable to set metadata for node ${nodeId} (reason: Node was not found).`
    );
    return;
  }
  // Use setSharedPluginData to store the metadata
  node.setSharedPluginData(pluginNamespace, metadataKey, JSON.stringify(value));
  // console.log(`Metadata "${key}" set for node ${nodeId}:`, value);
}

export function getMetadata<T>(nodeId: string, key: string): T | undefined {
  // Create a unique key for each piece of metadata
  const metadataKey = `node_${nodeId}_${key}`;
  // Get the node by the given id
  const node = figma.getNodeById(nodeId);
  // Short circuit if node does not exist
  if (!node) {
    console.error(
      `Unable to get metadata for node ${nodeId} (reason: Node was not found).`
    );
    return;
  }
  // Use getSharedPluginData to get the metadata
  const value = node.getSharedPluginData(pluginNamespace, metadataKey);
  // console.log(`Metadata "${key}" retrieved for node ${nodeId}:`, value);

  if (!value || value.length === 0) {
    return undefined;
  }

  return JSON.parse(value);
}

export function getDefaultMetadata() : IComponentSetMetadata {
  return {
    exposed: false,
    name: "",
    parts: [],
    tokenNameSegments: [],
    defaults: {},
    replacements: [],
    sharedVariants: [],
  };
}