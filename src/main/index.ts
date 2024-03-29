import config from "../common/config";
import figmaMessages from "../common/messages/bus";
import { changeSelection, closePlugin, documentChanged, getAllTokenNameSegmentsFromMain, getComponentSetsFromMain, getHandoffComponentsFromMain, getNodeByIdFromMain, getNodeByPathFromMain, getPartNodesFromMain, getTokenPreviewFromMain, pingMain, selectionChanged, setHandoffMetadataFromMain } from "../common/messages/definitions";
import { FigmaRpc } from "../common/messages/rpc";
import { UiBaseNode } from "../common/types";
import { isComponentSet, isSceneNode } from "../common/types/node-guards";
import { getCurrentState } from "./api/figma";
import { getHandoffMetadata, getVariantNames, setHandoffMetadata } from "./api/metadata";
import { getAllTokenNameSegments } from "./api/metadata/token-name-segments";
import { getComponentSets, getHandoffComponents, getNodeById, getNodeByPath, getPageNodeForNode, getUiBaseNodeById } from "./api/nodes";
import { setDebug } from "../common/utilities";
import { getTokenPreview } from "./api/preview/token-preview";

const debug = setDebug("main");

function initPlugin() {
  figma.showUI(__html__, config.windowDimensions);
  registerCommands();
  registerRpcHandlers();
  registerFigmaEventHandlers();
}

function registerFigmaEventHandlers() {
  figma.on("selectionchange", () => {
    if (figma.currentPage.selection.length > 0) {
      figmaMessages.publish(selectionChanged(getCurrentState()));
    }
  });

  figma.on("documentchange", () => {
    debug.log("Document changed");
    figmaMessages.publish(documentChanged(null));
  });

  figma.on("stylechange", () => {
    debug.log("Style changed");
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
    debug.log("Setting metadata from main", nodeId, metadata);
    setHandoffMetadata(nodeId, metadata);
  });
  
}

function registerRpcHandlers() {
  FigmaRpc.handle(pingMain, (params) => {
    debug.log(params);
  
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

  FigmaRpc.handle(getNodeByPathFromMain, ({ startNodeId, path }) => {
    const node = figma.getNodeById(startNodeId);
    return getNodeByPath(node, path);
  });

  FigmaRpc.handle(getPartNodesFromMain, ({ componentSetId }) => {
    const componentSet = getNodeById(componentSetId);
    const partNodes: UiBaseNode[] = [];

    if (isComponentSet(componentSet)) {
      const metadata = getHandoffMetadata(componentSet);
      metadata.parts.forEach((part) => {
        part.definitions.forEach((definition) => {
          const node = getNodeByPath(componentSet, definition.from);
          if (node) {
            partNodes.push(node);
          } else {
            throw new Error(`Could not find node for path ${definition.from}`);
          }
        });
      });
    } else {
      throw new Error(`${componentSetId} is not a component set`);
    }

    return partNodes;
  });

  FigmaRpc.handle(getTokenPreviewFromMain, ({ componentSetId }) => {
    const componentSet = getNodeById(componentSetId);
    if (!isComponentSet(componentSet)) {
      throw new Error(`${componentSetId} is not a component set`);
    }

    return {
      tokenPreview: getTokenPreview(componentSet)
    };
  });
}

initPlugin();