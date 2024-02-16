import { emit, getDocumentComponents, getSceneNodeById, on, showUI } from "@create-figma-plugin/utilities";
import {
  getDefaultMetadata,
  getMetadata,
  getParentComponentSetNode,
  getPathRelativeToComponentSet,
  isWithinComponentSet,
  setMetadata,
} from "./utilities";
import { IComponentSetMetadata, IHandoffComponentNode, ISelection, IState } from "./types";
import {
  NodeMetadataSaveHandler,
  RequestSelectionChangeHandler,
  SelectionChangeHandler,
  UIReadyHandler,
} from "./types/events";

function getCurrentState(): IState {
  const components = getHandoffComponents(figma.root);
  const selection = getCurrentPageSelection();

  return {
    components,
    selection
  }
}

const getHandoffComponents = (node: BaseNode): IHandoffComponentNode[] => {
  if (node.type === 'COMPONENT_SET') {
    // Step 3: Retrieving Metadata
    const metadata = getMetadata<IComponentSetMetadata>(node.id, "settings");

    // Check if the metadata contains the key "exposed"
    if (metadata && metadata.exposed) {
      // Return the name of the component set
      return [{ name: metadata.name, node: { id: node.id, name: node.name } }];
    }
  }

  // Initialize an array to store component set names
  let componentSetNames: IHandoffComponentNode[] = [];

  // Recursively traverse child nodes
  if ('children' in node) {
    for (const child of node.children) {
      // Add the names of component sets to the array
      const componentNames = getHandoffComponents(child);
      componentSetNames = componentSetNames.concat(componentNames);
    }
  }

  return componentSetNames;
};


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

  on<UIReadyHandler>("UI_READY", () => {
    emit<SelectionChangeHandler>("SELECTION_CHANGE", getCurrentState());
  });

  on<RequestSelectionChangeHandler>("REQUEST_SELECTION_CHANGE", (nodeId) => {
    const node = getSceneNodeById(nodeId);
    figma.currentPage.selection = [node];
    figma.viewport.scrollAndZoomIntoView([node]);
  });

  figma.on("selectionchange", () => {
    emit<SelectionChangeHandler>("SELECTION_CHANGE", getCurrentState());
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
