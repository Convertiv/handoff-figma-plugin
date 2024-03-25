export const Exportables = ['BACKGROUND', 'BORDER', 'SPACING', 'TYPOGRAPHY', 'FILL', 'EFFECT', 'OPACITY', 'SIZE'];
export const SceneNodeTypes = ['COMPONENT', 'INSTANCE', 'FRAME', 'GROUP', 'RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR', 'LINE', 'VECTOR', 'TEXT', 'BOOLEAN_OPERATION', 'SLICE', 'COMPONENT_SET', 'STICKY', 'PAGE', 'DOCUMENT'];

export type Exportable = typeof Exportables[number];
export type TokenNameSegments = IComponentSetMetadata["tokenNameSegments"]; // Handoff token name segments in format of ${Variant.Name}
export type VariantGroupProperties = ComponentSetNode["variantGroupProperties"]; // Figma variantGroupProperties
export type VariantPropertyNames = string[]; // Variant property names for the metadata
export type VariantDefaults = { [variantProperty: string]: string };
export type VariantPropertyValueReplacement = [variantProperty: string, find: string, replace: string];
export type VariantReplacements = VariantPropertyValueReplacement[];

export interface IHandoffComponentNode extends Pick<ComponentSetNode, "variantGroupProperties" | "id" | "name" | "description">{
  name: string;
  metadata: IComponentSetMetadata;
}

export interface IState {
  components: IHandoffComponentNode[];
  selection: ISelection[] | undefined;
}

export interface ISelection {
  id: string;
  type: SceneNode["type"];
  name: string;
  path: string;
  variantProperties: ComponentSetNode["variantGroupProperties"];
  metadata: IComponentSetMetadata | undefined;
}

export interface IComponentSetMetadata {
  exposed: boolean;
  name: string;
  parts: IComponentPart[];
  tokenNameSegments: string[];
  defaults: VariantDefaults;
  replacements: VariantReplacements;
  sharedVariants: ISharedComponentVariant[];
}

export interface IComponentPart {
  name: string;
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