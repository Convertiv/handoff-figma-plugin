import config from "../../../common/config";
import { setDebug } from "../../../common/utilities";
import { IComponentSetMetadata, VariantGroupProperties, VariantPropertyNames } from "../../../common/types";
import { isComponentSet } from "../../../common/types/node-guards";
import { getUpdatedVariantDefaults } from "./defaults";
import { getUpdatedReplacements } from "./replacements";
import { getAllTokenNameSegments, getUpdatedTokenNameSegments } from "./token-name-segments";
import { getNodeById } from "../nodes";

const debug = setDebug('main.metadata');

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
  debug.log(`Metadata "${key}" set for node ${nodeId}:`, metadata);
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
  debug.log(`Metadata "${key}" retrieved for node ${nodeId}:`, value);

  if (!value || value.length === 0) {
    return undefined;
  }

  return JSON.parse(value);
}

export function getDefaultHandoffMetadata(): IComponentSetMetadata {
  return {
    exposed: false,
    name: undefined,
    parts: [],
    tokenNameSegments: getAllTokenNameSegments([]),
    defaults: {},
    replacements: [],
    sharedVariants: [],
  };
}

/**
 * Wrapper for getting the variant property names from the variantGroupProperties.
 * @param variantGroupProperties 
 * @returns 
 */
export function getVariantNames(variantGroupProperties: VariantGroupProperties): VariantPropertyNames {
  return Object.keys(variantGroupProperties);
}

export function getHandoffMetadata(node: ComponentSetNode): IComponentSetMetadata {
  const metadata = getMetadata(node.id, "settings");

  if (!metadata) {
    return {
      ...getDefaultHandoffMetadata(),
      name: node.name,
    };
  }

  return getMetadata(node.id, "settings");
};

export function setHandoffMetadata(nodeId: string, metadata: IComponentSetMetadata): void {
  setMetadata(nodeId, "settings", metadata);
}

export function resetHandoffMetadata(nodeId: string): void {
  const node = getNodeById(nodeId);
  
  setHandoffMetadata(nodeId, {
    ...getDefaultHandoffMetadata(),
    name: node.name,
    exposed: true,
  });
}

export function getUpdatedHandoffMetadata(node: ComponentSetNode): IComponentSetMetadata {
  const metadata = getHandoffMetadata(node);

  const tokenNameSegments = getUpdatedTokenNameSegments(getVariantNames(node.variantGroupProperties), metadata.tokenNameSegments);
  const defaults = getUpdatedVariantDefaults(node.variantGroupProperties, metadata.defaults);
  const replacements = getUpdatedReplacements(node.variantGroupProperties, metadata.replacements);

  return {
    ...metadata,
    tokenNameSegments,
    defaults,
    replacements,
  }
}