import { GroupedStyles, IComponentSetMetadata, IDetectedProperty, IFrameInstanceInfo, IHandoffComponentNode, ISelection, IUserPluginSettings, StartupLoadProgress, TokenNameSegments, UiBaseNode, UiColorObject, UiEffectObject, UiTypographyObject, UiVariableCollection, UiVariableCollectionsList, VariantGroupProperties } from "../types";
import { createFigmaMessageDefinition } from "./bus";
import { createFigmaRpcDefinition } from "./rpc";

export const uiReady = createFigmaMessageDefinition("UI_READY");
export const startupLoadProgress = createFigmaMessageDefinition<StartupLoadProgress>("STARTUP_LOAD_PROGRESS");
export const closePlugin = createFigmaMessageDefinition("CLOSE_PLUGIN");
export const documentChanged = createFigmaMessageDefinition<null>("DOCUMENT_CHANGED");
export const componentsChanged = createFigmaMessageDefinition<null>("COMPONENTS_CHANGED");
export const settingsChanged = createFigmaMessageDefinition<null>("SETTINGS_CHANGED");
export const selectionChanged = createFigmaMessageDefinition<{ selection: ISelection[] }>("SELECTION_CHANGED");
export const changeSelection = createFigmaMessageDefinition<{ nodeId: string }>("CHANGE_SELECTION");
export const saveNodeMetadata = createFigmaMessageDefinition<{ node: any, metadata: any }>("SAVE_NODE_METADATA");

export const setHandoffMetadataFromMain = createFigmaMessageDefinition<{ nodeId: string, metadata: IComponentSetMetadata }>("SET_HANDOFF_METADATA_FROM_MAIN");
export const resetHandoffMetadataFromMain = createFigmaMessageDefinition<{ nodeId: string }>("RESET_HANDOFF_METADATA_FROM_MAIN");
export const setUserPluginSettingsFromUi = createFigmaMessageDefinition<IUserPluginSettings>("SET_USER_PLUGIN_SETTINGS_FROM_MAIN");

export const pingMain = createFigmaRpcDefinition<{ ask: string }, { reply: string }>("PING_MAIN");

export const getMetadataFromMain = createFigmaRpcDefinition<{ nodeId: string, key: string }, { metadata: any }>("GET_METADATA_FROM_MAIN");
export const getAllTokenNameSegmentsFromMain = createFigmaRpcDefinition<VariantGroupProperties, TokenNameSegments>("GET_ALL_TOKEN_NAME_SEGMENTS_FROM_MAIN");
export const getHandoffComponentsFromMain = createFigmaRpcDefinition<null, IHandoffComponentNode[]>("GET_HANDOFF_COMPONENTS_FROM_MAIN");
export const getNodeByIdFromMain = createFigmaRpcDefinition<{ nodeId: string }, UiBaseNode>("GET_NODE_BY_ID_FROM_MAIN");
export const getComponentSetsFromMain = createFigmaRpcDefinition<null, IHandoffComponentNode[]>("GET_COMPONENT_SETS_FROM_MAIN");
export const getNodeByPathFromMain = createFigmaRpcDefinition<{ startNodeId: string, path: string }, UiBaseNode>("GET_NODE_BY_PATH_FROM_MAIN");
export const getVariantNodes = createFigmaRpcDefinition<{ componentSetId: string }, {[nodeId: string]: string}>("GET_AVAILABLE_VARIANT_NODES");
export const getPartNodesFromMain = createFigmaRpcDefinition<{ componentSetId: string }, UiBaseNode[]>("GET_PART_NODES_FROM_MAIN");
export const getTokenPreviewFromMain = createFigmaRpcDefinition<{ componentSetId: string }, { tokenPreview: string }>("GET_TOKEN_PREVIEW_FROM_MAIN");
export const getUserPluginSettingsFromMain = createFigmaRpcDefinition<null, IUserPluginSettings>("GET_USER_PLUGIN_SETTINGS_FROM_MAIN");
export const getSelectionFromMain = createFigmaRpcDefinition<null, ISelection[]>("GET_SELECTION_FROM_MAIN");
export const getColorsFromMain = createFigmaRpcDefinition<null, GroupedStyles<UiColorObject>>("GET_COLORS_FROM_MAIN");
export const getTypographyFromMain = createFigmaRpcDefinition<null, GroupedStyles<UiTypographyObject>>("GET_TYPOGRAPHY_FROM_MAIN");
export const getEffectsFromMain = createFigmaRpcDefinition<null, GroupedStyles<UiEffectObject>>("GET_EFFECTS_FROM_MAIN");
export const getColorsTokenPreviewFromMain = createFigmaRpcDefinition<null, { tokenPreview: string }>("GET_COLORS_TOKEN_PREVIEW_FROM_MAIN");
export const getTypographyTokenPreviewFromMain = createFigmaRpcDefinition<null, { tokenPreview: string }>("GET_TYPOGRAPHY_TOKEN_PREVIEW_FROM_MAIN");
export const getEffectsTokenPreviewFromMain = createFigmaRpcDefinition<null, { tokenPreview: string }>("GET_EFFECTS_TOKEN_PREVIEW_FROM_MAIN");

export const getVariableCollectionsFromMain = createFigmaRpcDefinition<null, UiVariableCollectionsList>("GET_VARIABLE_COLLECTIONS");
export const getVariableCollectionFromMain = createFigmaRpcDefinition<{ collectionId: string }, UiVariableCollection>("GET_VARIABLE_COLLECTION");
export const getVariableCollectionCssFromMain = createFigmaRpcDefinition<{ collectionId: string }, { css: string }>("GET_VARIABLE_COLLECTION_CSS");
export const getAllVariableCollectionsCssFromMain = createFigmaRpcDefinition<null, { css: string }>("GET_ALL_VARIABLE_COLLECTIONS_CSS");

export const navigateToComponentProperties = createFigmaMessageDefinition<{
  componentSetId: string;
}>("NAVIGATE_TO_COMPONENT_PROPERTIES");

export const getComponentPropertiesFromMain = createFigmaRpcDefinition<{ componentSetId: string }, IDetectedProperty[]>("GET_COMPONENT_PROPERTIES_FROM_MAIN");
export const getFrameInstancesFromMain = createFigmaRpcDefinition<{ frameNodeId: string }, IFrameInstanceInfo[]>("GET_FRAME_INSTANCES_FROM_MAIN");

export const exportImageFromMain = createFigmaRpcDefinition<
  { nodeId: string; format?: 'PNG' | 'JPG'; scale?: number },
  { bytes: number[]; filename: string; mimeType: string }
>("EXPORT_IMAGE_FROM_MAIN");

// ─── Handoff Platform — node linking ─────────────────────────────────────────

export const getHandoffLinkFromMain = createFigmaRpcDefinition<
  { nodeId: string },
  { componentId: string | null; projectId: string | null }
>("GET_HANDOFF_LINK_FROM_MAIN");

export const setHandoffLinkFromMain = createFigmaRpcDefinition<
  { nodeId: string; projectId: string; componentId: string },
  { success: boolean }
>("SET_HANDOFF_LINK_FROM_MAIN");

export const clearHandoffLinkFromMain = createFigmaRpcDefinition<
  { nodeId: string },
  { success: boolean }
>("CLEAR_HANDOFF_LINK_FROM_MAIN");

export const getHandoffLinksFromMain = createFigmaRpcDefinition<
  { nodeIds: string[] },
  Record<string, { componentId: string | null; projectId: string | null }>
>("GET_HANDOFF_LINKS_FROM_MAIN");

export const getFileKeyFromMain = createFigmaRpcDefinition<
  null,
  { fileKey: string }
>("GET_FILE_KEY_FROM_MAIN");

// ─── Per-file project association ────────────────────────────────────────────

export const getFileProjectIdFromMain = createFigmaRpcDefinition<
  null,
  { projectId: string | null }
>("GET_FILE_PROJECT_ID_FROM_MAIN");

export const setFileProjectIdFromMain = createFigmaRpcDefinition<
  { projectId: string },
  { success: boolean }
>("SET_FILE_PROJECT_ID_FROM_MAIN");