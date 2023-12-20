import { EventHandler } from "@create-figma-plugin/utilities";
import { IComponentSetMetadata, ISelection } from ".";

export interface SelectionChangeHandler extends EventHandler {
  name: "SELECTION_CHANGE";
  handler: (selection: ISelection[] | undefined) => void;
}

export interface NodeMetadataSaveHandler extends EventHandler {
  name: "NODE_METADATA_SAVE";
  handler: (selection: ISelection, metadata: IComponentSetMetadata | undefined) => void;
}