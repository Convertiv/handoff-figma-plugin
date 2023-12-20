import { EventHandler } from "@create-figma-plugin/utilities";
import { IComponentMetadata, ISelection } from ".";

export interface SelectionChangeHandler extends EventHandler {
  name: "SELECTION_CHANGE";
  handler: (selection: ISelection[] | undefined) => void;
}

export interface NodeMetadataSaveHandler extends EventHandler {
  name: "NODE_METADATA_SAVE";
  handler: (selection: ISelection, metadata: IComponentMetadata | undefined) => void;
}