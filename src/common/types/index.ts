export const Exportables = ['BACKGROUND', 'BORDER', 'SPACING', 'TYPOGRAPHY', 'FILL', 'EFFECT', 'OPACITY', 'SIZE'];

export type Exportable = typeof Exportables[number];
export type IVariantPropValueReplacement = [variantProperty: string, find: string, replace: string];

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
  defaults: { [variantProperty: string]: string };
  replacements: IVariantPropValueReplacement[];
  sharedVariants: ISharedComponentVariant[];
}

export interface IComponentPart {
  name: string;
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