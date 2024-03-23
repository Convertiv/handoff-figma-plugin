import config from "../../../common/config";
import { IComponentSetMetadata } from "../../../common/types";
import { debugMain } from "../../utilities";
import { isComponentSet } from "../nodes";
import { getVariantDefaults } from "./defaults";
import { getTokenNameSegments } from "./token-name-segments";

/**
 * Generate a namespaced key for plugin metadata on the node.
 * @param nodeId 
 * @param key 
 * @returns 
 */
export function getMetadataKey(nodeId: string, key: string) {
  return `node_${nodeId}_${key}`;
}

export function setMetadata(nodeId: string, key: string, metadata: object) {
  const metadataKey = getMetadataKey(nodeId, key);
  const node = figma.getNodeById(nodeId);
  
  if (!node) {
    throw new Error(
      `Unable to set metadata for node ${nodeId} (reason: Node was not found).`
    );
  }
  
  node.setSharedPluginData(config.pluginNamespace, metadataKey, JSON.stringify(metadata));
  debugMain(`Metadata "${key}" set for node ${nodeId}:`, metadata);
}

export function getMetadata(nodeId: string, key: string): IComponentSetMetadata {
  const metadataKey = getMetadataKey(nodeId, key);
  const node = figma.getNodeById(nodeId);
  
  if (!node || !isComponentSet(node)) {
    throw new Error(
      `Unable to get metadata for node ${nodeId} (reason: Node was not found, or wasn't a component set).`
    );
  }
  
  const value = node.getSharedPluginData(config.pluginNamespace, metadataKey);
  debugMain(`Metadata "${key}" retrieved for node ${nodeId}:`, value);

  if (!value || value.length === 0) {
    return getDefaultMetadata();
  }

  return JSON.parse(value);
}

export function getDefaultMetadata(): IComponentSetMetadata {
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

export function getHandoffMetadata(node: ComponentSetNode): IComponentSetMetadata {

  const metadata = getMetadata(node.id, "settings");
  const tokenNameSegments = getTokenNameSegments(node.variantGroupProperties, metadata.tokenNameSegments);
  const defaults = getVariantDefaults(node.variantGroupProperties, metadata.defaults);
  // TODO: Properly handle non-existing variant properties in replacements
  const replacements = metadata.replacements? metadata.replacements : [];

  return {
    ...metadata,
    tokenNameSegments,
    defaults,
    replacements,
  }
};
