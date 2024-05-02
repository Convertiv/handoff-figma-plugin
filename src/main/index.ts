import config from "../common/config";
import figmaMessages from "../common/messages/bus";
import { changeSelection, closePlugin, documentChanged, resetHandoffMetadataFromMain, selectionChanged, setHandoffMetadataFromMain, setUserPluginSettingsFromUi, settingsChanged } from "../common/messages/definitions";
import { isSceneNode } from "../common/types/node-guards";
import { getCurrentState } from "./api/figma";
import { resetHandoffMetadata, setHandoffMetadata } from "./api/metadata";
import { getPageNodeForNode} from "./api/nodes";
import { setDebug } from "../common/utilities";
import { registerRpcHandlers } from "./rpc";
import { setUserPluginSettings } from "./api/settings";
import { ComponentsCache } from "./api/cache";

const debug = setDebug("main");

function initPlugin() {
  figma.showUI(__html__, config.windowDimensions);
  registerCommands();
  registerRpcHandlers();
  registerFigmaEventHandlers();
}

function registerFigmaEventHandlers() {
  figma.on("selectionchange", async () => {
    figmaMessages.publish(selectionChanged(await getCurrentState()));
  });

  figma.on("documentchange", (event) => {
    debug.log("Document changed", event.documentChanges[0]);
    ComponentsCache.getInstance().documentChangedHandler(event);
    figmaMessages.publish(documentChanged(null));
  });

  figma.on("stylechange", () => {
    debug.log("Style changed");
  });
}

function registerCommands() {
  figmaMessages.subscribe(closePlugin, () => figma.closePlugin());
  
  figmaMessages.subscribe(changeSelection, ({ nodeId }) => {
    if (!nodeId) {
      figma.currentPage.selection = [];
      return;
    }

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

  figmaMessages.subscribe(resetHandoffMetadataFromMain, ({ nodeId }) => {
    debug.log("Resetting metadata from main", nodeId);
    resetHandoffMetadata(nodeId);
  });

  figmaMessages.subscribe(setUserPluginSettingsFromUi, (settings) => {
    return setUserPluginSettings(settings).then(() => {
      figmaMessages.publish(settingsChanged(null));
    });
  });
  
}

initPlugin();