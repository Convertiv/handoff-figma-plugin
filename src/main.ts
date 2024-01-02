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
            getMetadata<IComponentSetMetadata>(componentSetNode.id, "settings") ??
            getDefaultMetadata();

          if (
            !metadata.tokenNameSegments ||
            metadata.tokenNameSegments.length === 0
          ) {
            metadata.tokenNameSegments = [
              "${Component}",
              ...Object.keys(variantProperties).map(
                (variantProperty) => "${Variant." + variantProperty + "}"
              ),
              "${Part}",
              "${Property}",
            ];
          }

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
