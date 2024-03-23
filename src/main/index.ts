import config from "../common/config";
import figmaMessages from "../common/messages/bus";
import { changeSelection, closePlugin, getComponentSetsFromMain, getHandoffComponentsFromMain, pingMain, selectionChanged } from "../common/messages/definitions";
import { FigmaRpc } from "../common/messages/rpc";
import { getCurrentState } from "./api/figma";
import { getComponentSets, getHandoffComponents } from "./api/nodes";

function initPlugin() {
  figma.showUI(__html__, config.windowDimensions);
  registerCommands();
  registerRpcHandlers();

  figma.on("selectionchange", () => {
    figmaMessages.publish(selectionChanged(getCurrentState()));
  });
}

function registerCommands() {
  figmaMessages.subscribe(closePlugin, () => figma.closePlugin());
  
  figmaMessages.subscribe(changeSelection, ({ node }) => {
    // const node = getSceneNodeById(node.id);
    figma.currentPage.selection = [node];
    figma.viewport.scrollAndZoomIntoView([node]);
  });
}

function registerRpcHandlers() {
  FigmaRpc.handle(pingMain, (params) => {
    console.log(params);
  
    return {
      reply: "Pong"
    };
  });

  FigmaRpc.handle(getHandoffComponentsFromMain, () => {
    return getHandoffComponents(figma.root);
  });

  FigmaRpc.handle(getComponentSetsFromMain, () => {
    return getComponentSets(figma.root);
  });
}

initPlugin();