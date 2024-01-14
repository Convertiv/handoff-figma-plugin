import { EventHandler } from "@create-figma-plugin/utilities";
import { IComponentSetMetadata, ISelection, IState } from ".";

export interface UIReadyHandler extends EventHandler {
  name: "UI_READY";
  handler: () => void;
}

export interface SelectionChangeHandler extends EventHandler {
  name: "SELECTION_CHANGE";
  handler: (state: IState) => void;
}

export interface RequestSelectionChangeHandler extends EventHandler {
  nname: "REQUEST_SELECTION_CHANGE";
  handler: (nodeId: string) => void;
}

export interface NodeMetadataSaveHandler extends EventHandler {
  name: "NODE_METADATA_SAVE";
  handler: (selection: ISelection, metadata: IComponentSetMetadata | undefined) => void;
}