import { processComponentSet } from "./extract";
import { getColorFoundations, getEffectFoundations, getTypographyFoundations } from "./foundations";
import { transformComponentsToCssVariables } from './handoff/transformers/css/component';
import transformColors from "./handoff/transformers/css/design/colors";
import transformEffects from "./handoff/transformers/css/design/effects";
import transformTypography from "./handoff/transformers/css/design/typography";

export async function getTokenPreview(node: ComponentSetNode) {
  const tokensets = await processComponentSet(node);
  let tokens: string = "";

  for (const key in tokensets) {
    tokens = transformComponentsToCssVariables("map", tokensets[key]);
  }
  return tokens;
};

export async function getColorsTokenPreview() {
  const colors = await getColorFoundations();
  return transformColors(colors);
}

export async function getTypographyTokenPreview() {
  const typography = await getTypographyFoundations();
  return transformTypography(typography);
}

export async function getEffectTokenPreview() {
  const effect = await getEffectFoundations();
  return transformEffects(effect);
}