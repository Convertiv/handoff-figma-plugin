import config from "../../../common/config";
import { setDebug } from "../../../common/utilities";
import { IComponentSetMetadata, VariantGroupProperties, VariantPropertyNames } from "../../../common/types";
import { isComponentSet } from "../../../common/types/node-guards";
import { getUpdatedVariantDefaults } from "./defaults";
import { getUpdatedReplacements } from "./replacements";
import { getAllTokenNameSegments, getUpdatedTokenNameSegments } from "./token-name-segments";
import { getNodeById } from "../nodes";
import { ComponentsCache } from "../cache";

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

export async function setMetadata(nodeId: string, key: string, metadata: object) {
  const metadataKey = getMetadataKey(nodeId, key);
  const node = await getNodeById(nodeId);

  if (!node) {
    throw new Error(
      `Unable to set metadata for node ${nodeId} (reason: Node was not found).`
    );
  }

  node.setSharedPluginData(config.pluginNamespace, metadataKey, JSON.stringify(metadata));
  debug.log(`Metadata "${key}" set for node ${nodeId}:`, metadata);
}

export async function getMetadata(node: BaseNode, key: string): Promise<IComponentSetMetadata> {
  const metadataKey = getMetadataKey(node.id, key);

  if (!node || !isComponentSet(node)) {
    throw new Error(
      `Unable to get metadata for node ${node.id} (reason: Node was not found, or wasn't a component set).`
    );
  }

  const value = node.getSharedPluginData(config.pluginNamespace, metadataKey);
  debug.log(`Metadata "${key}" retrieved for node ${node.id}:`, value);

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

export async function getHandoffMetadata(node: ComponentSetNode): Promise<IComponentSetMetadata> {
  const defaultMetadata = getDefaultHandoffMetadata();
  const metadata = await getMetadata(node, "settings") || {};

  // Normalize metadata: Use default values for any missing or undefined properties
  return {
    ...defaultMetadata,
    ...Object.keys(defaultMetadata).reduce((normalized, key) => {
      normalized[key] = metadata[key] !== undefined ? metadata[key] : defaultMetadata[key];
      return normalized;
    }, {} as Partial<IComponentSetMetadata>),
    name: node.name,
  };
};

export function setHandoffMetadata(nodeId: string, metadata: IComponentSetMetadata): void {
  ComponentsCache.getInstance().updateComponentMetadata(nodeId, metadata);
  console.log(ComponentsCache.getInstance())
  setMetadata(nodeId, "settings", metadata);
}

export async function resetHandoffMetadata(nodeId: string) {
  const node = await getNodeById(nodeId);

  setHandoffMetadata(nodeId, {
    ...getDefaultHandoffMetadata(),
    name: node.name,
    exposed: true,
  });
}

export async function getUpdatedHandoffMetadata(node: ComponentSetNode): Promise<IComponentSetMetadata> {
  const metadata = await getHandoffMetadata(node);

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