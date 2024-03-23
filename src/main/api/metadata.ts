import config from "../../common/config";
import { IComponentSetMetadata } from "../../common/types";
import { isComponentSet } from "./nodes";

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
  node.setSharedPluginData(config.pluginNamespace, metadataKey, JSON.stringify(value));
  // console.log(`Metadata "${key}" set for node ${nodeId}:`, value);
}

export function getMetadata(nodeId: string, key: string): IComponentSetMetadata {
  // Create a unique key for each piece of metadata
  const metadataKey = `node_${nodeId}_${key}`;
  // Get the node by the given id
  const node = figma.getNodeById(nodeId);
  // Short circuit if node does not exist
  if (!node || !isComponentSet(node)) {
    throw new Error(
      `Unable to get metadata for node ${nodeId} (reason: Node was not found).`
    );
  }
  // Use getSharedPluginData to get the metadata
  const value = node.getSharedPluginData(config.pluginNamespace, metadataKey);
  // console.log(`Metadata "${key}" retrieved for node ${nodeId}:`, value);

  if (!value || value.length === 0) {
    return getDefaultMetadata();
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

export function refreshMetadata (
    metadata: IComponentSetMetadata,
    variantProperties: ComponentSetNode["variantGroupProperties"]
  ):void {

  const variantPropertyKeys = Object.keys(variantProperties);

  metadata.tokenNameSegments ??= [];

  const hasTokenNameSegments =
    metadata.tokenNameSegments && metadata.tokenNameSegments.length > 0;

  if (!hasTokenNameSegments) {
    // Initialize default token name segments array
    metadata.tokenNameSegments = [
      "${Component}",
      ...variantPropertyKeys.map(
        (variantProperty) => "${Variant." + variantProperty + "}"
      ),
      "${Part}",
      "${Property}",
    ];
  } else {
    // Construct array of variant props currently used as token name segments
    const tokenNameVariantSegments = metadata.tokenNameSegments
      .map((segment) => {
        const match = segment.match(/\${Variant\.(\w+\s*\w*)}/);
        return match ? match[1] : null;
      })
      .filter((segment) => segment !== null);

    // Append new variant properties as token name segments (if any)
    const variantPropertiesToAdd = variantPropertyKeys.filter(
      (variantProperty) => !tokenNameVariantSegments.includes(variantProperty)
    );
    if (variantPropertiesToAdd.length > 0) {
      variantPropertiesToAdd.forEach((variantProperty) =>
        metadata.tokenNameSegments.push("${Variant." + variantProperty + "}")
      );
    }

    // Remove non-existing variant properties from token name segments (if any)
    const variantPropertiesToRemove = tokenNameVariantSegments.filter(
      (segment) => !variantPropertyKeys.includes(segment!)
    );
    if (variantPropertiesToRemove.length > 0) {
      metadata.tokenNameSegments = metadata.tokenNameSegments.filter(
        (segment) => {
          const match = segment.match(/\${Variant\.(\w+\s*\w*)}/);
          return !match || !variantPropertiesToRemove.includes(match[1]);
        }
      );
    }
  }

  metadata.defaults ??= {};

  const hasDefaults =
    metadata.defaults && Object.keys(metadata.defaults).length > 0;

  if (!hasDefaults) {
    // Initialize default array of defaults
    Object.entries(variantProperties).forEach(([variantProperty, data]) => {
      metadata.defaults[variantProperty] = data.values[0] ?? "";
    });
  } else {
    // TODO: Properly handle new or non-existing variant properties
  }

  metadata.replacements ??= [];

  const hasReplaceRules =
    metadata.replacements && metadata.replacements.length > 0;

  if (hasReplaceRules) {
    // TODO: Properly handle non-existing variant properties
  }
};
