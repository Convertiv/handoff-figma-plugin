export const Exports = ['BACKGROUND', 'BORDER', 'SPACING', 'TYPOGRAPHY', 'FILL', 'EFFECT', 'OPACITY', 'SIZE'];
export const SceneNodeTypes = ['COMPONENT', 'INSTANCE', 'FRAME', 'GROUP', 'RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR', 'LINE', 'VECTOR', 'TEXT', 'BOOLEAN_OPERATION', 'SLICE', 'COMPONENT_SET', 'STICKY', 'PAGE', 'DOCUMENT'];

export type Export = typeof Exports[number];
export type Exportable = "BACKGROUND" | "BORDER" | "SPACING" | "TYPOGRAPHY" | "FILL" | "EFFECT" | "OPACITY" | "SIZE";
export type TokenNameSegments = IComponentSetMetadata["tokenNameSegments"]; // Handoff token name segments in format of ${Variant.Name}
export type VariantGroupProperties = ComponentSetNode["variantGroupProperties"]; // Figma variantGroupProperties
export type VariantPropertyNames = string[]; // Variant property names for the metadata
export type VariantDefaults = { [variantProperty: string]: string };
export type VariantPropertyValueReplacement = [variantProperty: string, find: string, replace: string];
export type VariantReplacements = VariantPropertyValueReplacement[];

export interface UiBaseNode extends Pick<BaseNode, "id" | "name" | "type"> {
  path: string | null;
}

export interface UiHandoffComponentNode extends Pick<ComponentSetNode, "id" | "name" | "variantGroupProperties" | "description">{
  metadata: IComponentSetMetadata;
}
export interface IHandoffComponentNode
  extends Pick<ComponentSetNode, 'variantGroupProperties' | 'id' | 'name' | 'description'> {
  name: string;
  metadata: IComponentSetMetadata;
}

export interface IState {
  selection: ISelection[] | undefined;
}

export interface ISelection {
  nodeId: string;
  componentSetId: string | null;
  pageNodeId: string | null;
  path: string | null;
}

export interface IComponentSetMetadata {
  exposed: boolean;
  name: string;
  parts: IComponentPart[];
  tokenNameSegments: string[];
  defaults: VariantDefaults;
  replacements: VariantReplacements;
  sharedVariants: ISharedComponentVariant[];
  cssRootClass?: string;
  integration?: string;
}

export interface IComponentPart {
  name: string;
  key?: string;
  definitions?: IExportDefinition[];
}

export interface IExportDefinition {
  from: string;
  export?: Exportable[];
}

export interface ISharedComponentVariant {
  componentId: string;
  sharedVariantProperty?: string;
  distinctiveVariantProperties?: string[];
}

export interface IUserPluginSettings {
  autoselectComponent: boolean;
  useExperimentalFeatures: boolean;
  integrations: string;
}

export interface UiEffectObject {
  name: string;
  machineName: string;
  group: string;
  groupLabel: string;
  effects: UiEffectParametersObject[];
}

export interface UiColorObject {
  name: string;
  machineName: string;
  value: string | null;
  blend: string | null;
  group: string;
  groupLabel: string;
  sass: string;
}

export interface UiTypographyObject {
  name: string;
  machine_name: string;
  group: string;
  groupLabel: string;
  values: UiTypographyValues;
}

export interface UiTypographyValues {
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  lineHeight: string | number;
  lineHeightPx: number;
  lineHeightPct: number;
  letterSpacing: string;
  textDecoration: string;
  textCase: string;
}

export interface UiEffectParametersObject {
  type: Effect['type'];
  value: string;
}

export type GroupedStyles<S extends UiEffectObject | UiColorObject | UiTypographyObject>  = {
  [group: string]: S[];
}

export type StartupLoadProgress = {
  totalSteps: number;
  currentStep: number;
  message: string;
}

export type ComponentIntegrationRecipePart = {
  name: string,
  require: Exportable[],
};

export type ComponentIntegrationRecipe = {
  cssRootClass?: string;
  parts?: ComponentIntegrationRecipePart[] | string[];
  defaults?: {
    [key: string]: string;
  };
  replaceRules?: {
    [key: string]: { [key: string]: string };
  };
  tokenNameSegments?: string[];
  require?: {
    variantProps?: string[];
    variantValues?: {
      [key: string]: string[];
    };
  };
};

export type ComponentIntegrationCommon = Pick<ComponentIntegrationRecipe, "cssRootClass" | "parts">

export type ComponentIntegration = {
  name: string;
  common?: ComponentIntegrationCommon;
  recipes?: ComponentIntegrationRecipe[];
};

export type ComponentIntegrations = { components: ComponentIntegration[] };