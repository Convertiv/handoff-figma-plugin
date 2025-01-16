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
  definitions: IExportDefinition[];
}

export interface IExportDefinition {
  from: string;
  export: Exportable[];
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
  useVariableAlias: boolean;
  addVariableFallback: boolean;
  variablesColorMode: "hex" | "rgba";
  variablesUnit: "px" | "rem" | "none";
}

export interface UiEffectObject {
  id: string;
  name: string;
  machineName: string;
  group: string;
  groupLabel: string;
  effects: UiEffectParametersObject[];
  reference: string;
}

export interface UiColorObject {
  id: string;
  name: string;
  machineName: string;
  value: string | null;
  blend: string | null;
  group: string;
  groupLabel: string;
  sass: string;
  reference: string;
}

export interface UiTypographyObject {
  id: string;
  name: string;
  machine_name: string;
  group: string;
  groupLabel: string;
  values: UiTypographyValues;
  reference: string;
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

export type UiVariableCollectionsList = Pick<VariableCollection, "id" | "name">[];

export type UiVariableCollection = Pick<VariableCollection, "id" | "name" | "modes"> & {
  variables: UiVariable[];
}

export enum UiVariableType {
  COLOR = "color",
  ALIAS = "alias",
  NUMBER = "number",
  STRING = "string",
  BOOLEAN = "boolean",
}

export type UiVariableValue = {
  value: string;
  type: Exclude<UiVariableType, UiVariableType.ALIAS>;
};

export type UiVariableAlias = {
  id: string;
  name: string;
  value: string;
  type: UiVariableType.ALIAS;
}

export type UiVariable = Pick<Variable, "id" | "name" | "name" | "description" | "hiddenFromPublishing"> & {
  valuesByMode: UiVariableValuesByMode;
};

export type UiVariableValuesByMode = {
  [modeId: string]: UiVariableAlias | UiVariableValue;
}

export function isUiVariableAlias (value: UiVariableValue | UiVariableAlias): value is UiVariableAlias {
  return typeof value === 'object' && 'type' in value && value.type === UiVariableType.ALIAS;
}

export function isVariableAlias (value: VariableValue): value is VariableAlias {
  return typeof value === 'object' && 'type' in value && value.type === "VARIABLE_ALIAS";
}

export function isRGBAVariableValue (value: VariableValue): value is RGBA {
  return typeof value === 'object' && 'r' in value && 'g' in value && 'b' in value && 'a' in value;
}

export function isRGBVariableValue (value: VariableValue): value is RGB {
  return typeof value === 'object' && 'r' in value && 'g' in value && 'b' in value;
}

export function isStringVariableValue (value: VariableValue): value is string {
  return typeof value === 'string';
}

export function isNumberVariableValue (value: VariableValue): value is number {
  return typeof value === 'number';
}

export function isBooleanVariableValue (value: VariableValue): value is boolean {
  return typeof value === 'boolean';
}