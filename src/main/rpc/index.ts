import { FigmaRpc } from "../../common/messages/rpc";
import {
  getAllTokenNameSegmentsFromMain,
  getColorsFromMain,
  getColorsTokenPreviewFromMain,
  getComponentSetsFromMain,
  getEffectsFromMain,
  getEffectsTokenPreviewFromMain,
  getHandoffComponentsFromMain,
  getNodeByIdFromMain,
  getNodeByPathFromMain,
  getPartNodesFromMain,
  getSelectionFromMain,
  getTokenPreviewFromMain,
  getTypographyFromMain,
  getTypographyTokenPreviewFromMain,
  getUserPluginSettingsFromMain,
  pingMain,
} from "../../common/messages/definitions";
import { UiBaseNode } from "../../common/types";
import { getHandoffMetadata, getVariantNames } from "../api/metadata";
import { getAllTokenNameSegments } from "../api/metadata/token-name-segments";
import { getComponentSets, getHandoffComponents, getNodeById, getNodeByPath, getUiBaseNodeById } from "../api/nodes";
import { setDebug } from "../../common/utilities";
import { getColorsTokenPreview, getEffectTokenPreview, getTokenPreview, getTypographyTokenPreview } from "../api/preview/token-preview";
import { isComponentSet } from "../../common/types/node-guards";
import { getUserPluginSettings } from "../api/settings";
import { getCurrentPageSelection } from "../api/figma";
import { getColorFoundations, getEffectFoundations, getTypographyFoundations, groupStyles } from "../api/preview/foundations";

const debug = setDebug("rpc");

export function registerRpcHandlers() {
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

  FigmaRpc.handle(getUserPluginSettingsFromMain, () => {
    return getUserPluginSettings();
  });

  FigmaRpc.handle(getSelectionFromMain, () => {
    return getCurrentPageSelection();
  });

  FigmaRpc.handle(getColorsFromMain, async () => {
    const colors = await getColorFoundations();
    return groupStyles(colors);
  });

  FigmaRpc.handle(getTypographyFromMain, async () => {
    const typography = await getTypographyFoundations();
    return groupStyles(typography);
  });

  FigmaRpc.handle(getEffectsFromMain, async () => {
    const effects = await getEffectFoundations();
    return groupStyles(effects);
  });

  FigmaRpc.handle(getColorsTokenPreviewFromMain, async () => {
    const tokens = await getColorsTokenPreview();
    return {
      tokenPreview: tokens
    };
  });

  FigmaRpc.handle(getTypographyTokenPreviewFromMain, async () => {
    const tokens = await getTypographyTokenPreview();
    return {
      tokenPreview: tokens
    };
  });

  FigmaRpc.handle(getEffectsTokenPreviewFromMain, async () => {
    const tokens = await getEffectTokenPreview();
    return {
      tokenPreview: tokens
    };
  });
}