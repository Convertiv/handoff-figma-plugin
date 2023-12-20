import { emit, on, showUI } from "@create-figma-plugin/utilities";
import {
  getMetadata,
  getParentComponentSetNode,
  getPathRelativeToComponentSet,
  isWithinComponentSet,
  setMetadata,
} from "./utilities";
import { ISelection } from "./types";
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
          const relativePath = getPathRelativeToComponentSet(selectedNode);
          const isComponentSetNode = selectedNode.type !== "COMPONENT_SET";
          const parentComponentSetNode = isComponentSetNode
            ? getParentComponentSetNode(selectedNode)
            : null;
          const metadataNodeId = parentComponentSetNode
            ? parentComponentSetNode.id
            : selectedNode.id;
          const metadata = getMetadata(metadataNodeId, "settings");

          return {
            id: selectedNode.id,
            type: selectedNode.type,
            name: selectedNode.name,
            path: relativePath,
            metadata: metadata
              ? JSON.parse(metadata)
              : getDefaultComponentMetadata(),
          } as ISelection;
        })
    : undefined;
}

function getDefaultComponentMetadata() {
  return {
    exposed: false,
    name: "",
    parts: [],
  };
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

    // figma.editorType.

    if (storageNodeId) {
      metadata ??= getDefaultComponentMetadata();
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
