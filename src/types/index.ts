import { Exportables } from "../constants";

export type Exportable = typeof Exportables[number];

export interface ISelection {
  id: string;
  type: SceneNode["type"];
  name: string;
  path: string;
  metadata: IComponentMetadata | undefined;
}

export interface IComponentMetadata {
  exposed: boolean;
  name: string;
  parts: IComponentPart[];
}

export interface IComponentPart {
  name: string;
  definitions: IExportDefinition[];
}

export interface IExportDefinition {
  from: string;
  export: Exportable[];
}