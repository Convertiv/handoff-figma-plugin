import { FigmaRpc } from "../../common/messages/rpc";
import {
  getAllTokenNameSegmentsFromMain,
  getVariantNodes,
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
  getVariableCollectionsFromMain,
  getVariableCollectionFromMain,
  getVariableCollectionCssFromMain,
  getAllVariableCollectionsCssFromMain,
  getComponentPropertiesFromMain,
  getFrameInstancesFromMain,
  exportImageFromMain,
  getHandoffLinkFromMain,
  setHandoffLinkFromMain,
  clearHandoffLinkFromMain,
  getHandoffLinksFromMain,
  getFileKeyFromMain,
  getFileProjectIdFromMain,
  setFileProjectIdFromMain,
} from "../../common/messages/definitions";
import { UiBaseNode } from "../../common/types";
import { getHandoffMetadata, getVariantNames } from "../api/metadata";
import { getHandoffNodeLink, setHandoffNodeLink, clearHandoffNodeLink } from "../api/handoff-link";
import { getAllTokenNameSegments } from "../api/metadata/token-name-segments";
import { getComponents, getExposedComponents, getNodeById, getNodeByPath, getUiBaseNodeById } from "../api/nodes";
import { setDebug } from "../../common/utilities";
import { getColorsTokenPreview, getEffectTokenPreview, getTokenPreview, getTypographyTokenPreview } from "../api/preview/token-preview";
import { isComponentSet } from "../../common/types/node-guards";
import { getUserPluginSettings } from "../api/settings";
import { getCurrentPageSelection } from "../api/figma";
import { getColorFoundations, getEffectFoundations, getTypographyFoundations, groupStyles } from "../api/preview/foundations";
import { getAllVariableCollectionsCss, getVariableCollection, getVariableCollectionCss, getVariableCollections } from "../api/preview/variables";
import { scanComponentProperties } from "../api/property-scanner";
import { scanFrameInstances } from "../api/instance-reader";

const debug = setDebug("rpc");

export function registerRpcHandlers() {
  FigmaRpc.handle(pingMain, (params) => {
    debug.log(params);

    return {
      reply: "Pong"
    };
  });

  FigmaRpc.handle(getHandoffComponentsFromMain, () => {
    return getExposedComponents();
  });

  FigmaRpc.handle(getComponentSetsFromMain, () => {
    return getComponents();
  });

  FigmaRpc.handle(getAllTokenNameSegmentsFromMain, (variantPropertyGroup) => {
    return getAllTokenNameSegments(getVariantNames(variantPropertyGroup));
  });

  FigmaRpc.handle(getNodeByIdFromMain, ({ nodeId }) => {
    return getUiBaseNodeById(nodeId);
  });

  FigmaRpc.handle(getNodeByPathFromMain, async ({ startNodeId, path }) => {
    const startNode = await getNodeById(startNodeId);
    return getNodeByPath(startNode, path);
  });

  FigmaRpc.handle(getVariantNodes, async ({ componentSetId }) => {
    const componentSet = await getNodeById(componentSetId);

    if (!isComponentSet(componentSet)) {
      return {};
    }

    return componentSet.children
      .filter((child) => child.type === 'COMPONENT')
      .reduce((prev, current) => {
        return { ...prev, [current.id]: current.name };
      }, {});
  });

  FigmaRpc.handle(getPartNodesFromMain, async ({ componentSetId }) => {
    const componentSet = await getNodeById(componentSetId);
    const partNodes: UiBaseNode[] = [];

    if (isComponentSet(componentSet)) {
      const metadata = await getHandoffMetadata(componentSet);
      metadata.parts.forEach((part) => {
        part.definitions.forEach(async (definition) => {
          const node = await getNodeByPath(componentSet, definition.from);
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

    return Promise.all(partNodes);
  });

  FigmaRpc.handle(getTokenPreviewFromMain, async ({ componentSetId }) => {
    const componentSet = await getNodeById(componentSetId);
    if (!isComponentSet(componentSet)) {
      throw new Error(`${componentSetId} is not a component set`);
    }

    return {
      tokenPreview: await getTokenPreview(componentSet)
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

  FigmaRpc.handle(getVariableCollectionsFromMain, async () => {
    return await getVariableCollections();
  });

  FigmaRpc.handle(getVariableCollectionFromMain, async ({ collectionId }) => {
    return await getVariableCollection(collectionId, await getUserPluginSettings());
  });

  FigmaRpc.handle(getVariableCollectionCssFromMain, async ({ collectionId }) => {
    return await getVariableCollectionCss(collectionId);
  });

  FigmaRpc.handle(getAllVariableCollectionsCssFromMain, async () => {
    return await getAllVariableCollectionsCss();
  });

  FigmaRpc.handle(getComponentPropertiesFromMain, async ({ componentSetId }) => {
    const node = await getNodeById(componentSetId);
    if (!isComponentSet(node)) {
      throw new Error(`${componentSetId} is not a component set`);
    }
    return scanComponentProperties(node);
  });

  FigmaRpc.handle(getFrameInstancesFromMain, async ({ frameNodeId }) => {
    const node = await getNodeById(frameNodeId);
    if (!node) {
      throw new Error(`Node ${frameNodeId} not found`);
    }
    return scanFrameInstances(node);
  });

  FigmaRpc.handle(exportImageFromMain, async ({ nodeId, format, scale }) => {
    const node = await getNodeById(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }

    const exportFormat = format || 'PNG';
    const exportScale = scale || 2;

    const bytes = await (node as SceneNode).exportAsync({
      format: exportFormat,
      constraint: { type: 'SCALE', value: exportScale },
    });

    const mimeType = exportFormat === 'JPG' ? 'image/jpeg' : 'image/png';
    const ext = exportFormat === 'JPG' ? '.jpg' : '.png';
    const safeName = node.name.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();

    return {
      bytes: Array.from(bytes),
      filename: `${safeName}${ext}`,
      mimeType,
    };
  });

  // ─── Handoff Platform — node link helpers ──────────────────────────────────

  FigmaRpc.handle(getHandoffLinkFromMain, async ({ nodeId }) => {
    const node = await getNodeById(nodeId);
    if (!node) {
      return { componentId: null, projectId: null };
    }
    return getHandoffNodeLink(node);
  });

  FigmaRpc.handle(setHandoffLinkFromMain, async ({ nodeId, projectId, componentId }) => {
    const node = await getNodeById(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }
    setHandoffNodeLink(node, projectId, componentId);
    return { success: true };
  });

  FigmaRpc.handle(clearHandoffLinkFromMain, async ({ nodeId }) => {
    const node = await getNodeById(nodeId);
    if (!node) {
      return { success: false };
    }
    clearHandoffNodeLink(node);
    return { success: true };
  });

  FigmaRpc.handle(getHandoffLinksFromMain, async ({ nodeIds }) => {
    const result: Record<string, { componentId: string | null; projectId: string | null }> = {};
    for (const nodeId of nodeIds) {
      try {
        const node = await getNodeById(nodeId);
        result[nodeId] = node ? getHandoffNodeLink(node) : { componentId: null, projectId: null };
      } catch {
        result[nodeId] = { componentId: null, projectId: null };
      }
    }
    return result;
  });

  FigmaRpc.handle(getFileKeyFromMain, () => {
    return { fileKey: figma.fileKey ?? '' };
  });

  // ─── Per-file project association ──────────────────────────────────────────

  FigmaRpc.handle(getFileProjectIdFromMain, () => {
    const projectId = figma.root.getPluginData('handoffProjectId') || null;
    return { projectId };
  });

  FigmaRpc.handle(setFileProjectIdFromMain, ({ projectId }) => {
    figma.root.setPluginData('handoffProjectId', projectId);
    return { success: true };
  });
}