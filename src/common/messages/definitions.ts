import { IHandoffComponentNode, ISelection } from "../types";
import { createFigmaMessageDefinition } from "./bus";
import { createFigmaRpcDefinition } from "./rpc";

export const uiReady = 
  createFigmaMessageDefinition("UI_READY");

export const closePlugin =
  createFigmaMessageDefinition("CLOSE_PLUGIN");

export const selectionChanged = 
  createFigmaMessageDefinition<{ components: IHandoffComponentNode[], selection: ISelection[] }>("SELECTION_CHANGED");

export const changeSelection = 
  createFigmaMessageDefinition<{ node: SceneNode }>("CHANGE_SELECTION");

export const saveNodeMetadata = 
  createFigmaMessageDefinition<{ node: any, metadata: any }>("SAVE_NODE_METADATA");

export const pingMain = createFigmaRpcDefinition<{ ask: string }, { reply: string }>("PING_MAIN");