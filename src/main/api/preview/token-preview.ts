import { processComponentSet } from "./extract";
import { transform } from './handoff/transformers/transformer';
import { transformComponentsToCssVariables } from './handoff/transformers/css/component';

export const previewTokens = (node: ComponentSetNode) => {
  const tokensets = processComponentSet(node);
  for (const key in tokensets) {
    const tokens = transformComponentsToCssVariables("map", tokensets[key]);
    console.log("Tokens", tokens);
  }
};