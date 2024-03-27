import config from "../common/config";
import figmaMessages from "../common/messages/bus";
import { changeSelection, closePlugin, documentChanged, getAllTokenNameSegmentsFromMain, getComponentSetsFromMain, getHandoffComponentsFromMain, getNodeByIdFromMain, pingMain, selectionChanged, setHandoffMetadataFromMain } from "../common/messages/definitions";
import { FigmaRpc } from "../common/messages/rpc";
import { isComponentSet, isSceneNode } from "../common/types/node-guards";
import { getCurrentState } from "./api/figma";
import { getVariantNames, setHandoffMetadata } from "./api/metadata";
import { getAllTokenNameSegments } from "./api/metadata/token-name-segments";
import { getComponentSets, getHandoffComponents, getPageNodeForNode, getUiBaseNodeById } from "./api/nodes";
import { previewTokens } from "./api/preview/token-preview";

function initPlugin() {
  figma.showUI(__html__, config.windowDimensions);
  registerCommands();
  registerRpcHandlers();
  registerFigmaEventHandlers();
}

function registerFigmaEventHandlers() {
  figma.on("selectionchange", () => {
    if (figma.currentPage.selection.length > 0) {
      if (isComponentSet(figma.currentPage.selection[0])) {
        previewTokens(figma.currentPage.selection[0]);
      }
      figmaMessages.publish(selectionChanged(getCurrentState()));
    }
  });

  figma.on("documentchange", () => {
    console.log("Document changed");
    figmaMessages.publish(documentChanged(null));
  });

  figma.on("stylechange", () => {
    console.log("Style changed");
  });
}

function registerCommands() {
  figmaMessages.subscribe(closePlugin, () => figma.closePlugin());
  
  figmaMessages.subscribe(changeSelection, ({ nodeId }) => {
    const node = figma.getNodeById(nodeId);
    // const node = getSceneNodeById(node.id);
    if (isSceneNode(node)) {
      const pageNode = getPageNodeForNode(node);
      if (pageNode && figma.currentPage !== pageNode) {
        figma.currentPage = pageNode;
      }
      figma.currentPage.selection = [node];
      figma.viewport.scrollAndZoomIntoView([node]);
    }
  });

  figmaMessages.subscribe(setHandoffMetadataFromMain, ({ nodeId, metadata }) => {
    console.log("Setting metadata from main", nodeId, metadata);
    setHandoffMetadata(nodeId, metadata);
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

  FigmaRpc.handle(getAllTokenNameSegmentsFromMain, (variantPropertyGroup) => {
    return getAllTokenNameSegments(getVariantNames(variantPropertyGroup));
  });

  FigmaRpc.handle(getNodeByIdFromMain, ({ nodeId }) => {
    return getUiBaseNodeById(nodeId);
  });
}

initPlugin();