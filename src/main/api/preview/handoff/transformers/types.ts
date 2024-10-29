export type FoundationType = 'colors' | 'typography' | 'effects';
export type TokenType = 'css' | 'scss' | 'sd' | 'map';
export type TokenDict = {
  [property: string]:
    | string
    | Error
    | {
        value: string | Error;
        isSupportedCssProperty?: boolean;
        comment?: string;
      };
};

export interface TransformerOutput {
  components: Record<string, string>;
  design: Record<FoundationType, string>;
  attachments?: Record<string, string>
}

export interface Token {
  name: string,
  value: string,
  metadata: {
    part: string,
    cssProperty: string,
    isSupportedCssProperty: boolean,
    nameSegments: string[],
    comment?: string,
  },
}