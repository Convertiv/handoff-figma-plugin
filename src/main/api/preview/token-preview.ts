import { processComponentSet } from "./extract";
import { transformComponentsToCssVariables } from './handoff/transformers/css/component';

export function getTokenPreview(node: ComponentSetNode) {
  const tokensets = processComponentSet(node);
  let tokens: string = "";

  for (const key in tokensets) {
    tokens = transformComponentsToCssVariables("map", tokensets[key]);
  }
  return tokens;
};