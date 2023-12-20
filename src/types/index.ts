import { Exportables } from "../constants";

export type Exportable = typeof Exportables[number];

export interface ISelection {
  id: string;
  type: SceneNode["type"];
  name: string;
  path: string;
  variantProperties: string[];
  metadata: IComponentSetMetadata | undefined;
}

export interface IComponentSetMetadata {
  exposed: boolean;
  name: string;
  parts: IComponentPart[];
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