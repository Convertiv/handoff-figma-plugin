import { emit, on, showUI } from "@create-figma-plugin/utilities";
import {
  getDefaultMetadata,
  getMetadata,
  getParentComponentSetNode,
  getPathRelativeToComponentSet,
  isWithinComponentSet,
  setMetadata,
} from "./utilities";
import { IComponentSetMetadata, ISelection } from "./types";
import {
  NodeMetadataSaveHandler,
  SelectionChangeHandler,
} from "./types/events";

function getCurrentPageSelection() {
  return figma.currentPage.selection.length > 0
    ? figma.currentPage.selection
        .filter(
          (selectedNode) =>
            selectedNode.type === "COMPONENT_SET" ||
            isWithinComponentSet(selectedNode)
        )
        .map((selectedNode) => {
          const componentSetNode =
            selectedNode.type === "COMPONENT_SET"
              ? selectedNode
              : getParentComponentSetNode(selectedNode)!;

          const variantProperties = componentSetNode.variantGroupProperties;

          const path = getPathRelativeToComponentSet(selectedNode);
          const metadata =
            getMetadata<IComponentSetMetadata>(
              componentSetNode.id,
              "settings"
            ) ?? getDefaultMetadata();

          refreshMetadata(metadata, variantProperties);

          return {
            id: selectedNode.id,
            type: selectedNode.type,
            name: selectedNode.name,
            path,
            variantProperties,
            metadata,
          } as ISelection;
        })
    : undefined;
}

export default function () {
  on<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", (selection, metadata) => {
    let storageNodeId: string | null = null;

    if (selection.type === "COMPONENT_SET") {
      storageNodeId = selection.id;
    } else {
      const parentComponentSetNode = getParentComponentSetNode(
        figma.getNodeById(selection.id)!
      );
      if (parentComponentSetNode) {
        storageNodeId = parentComponentSetNode.id;
      }
    }

    if (storageNodeId) {
      metadata ??= getDefaultMetadata();
      setMetadata(storageNodeId, "settings", metadata);
    }
  });

  figma.on("selectionchange", () => {
    emit<SelectionChangeHandler>("SELECTION_CHANGE", getCurrentPageSelection());
  });

  showUI({
    height: 320,
    width: 240,
  });
}

const refreshMetadata = (
  metadata: IComponentSetMetadata,
  variantProperties: ComponentSetNode["variantGroupProperties"]
) => {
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
        const match = segment.match(/\${Variant\.(\w+)}/);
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
          const match = segment.match(/\${Variant\.(\w+)}/);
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
