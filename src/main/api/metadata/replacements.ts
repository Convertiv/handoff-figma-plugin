import { VariantGroupProperties, VariantReplacements } from "../../../common/types";

export function getUpdatedReplacements(_variantGroupProperties: VariantGroupProperties, currentReplacements?: VariantReplacements, ): VariantReplacements {
  // TODO: Properly handle non-existing variant properties in replacements
  return currentReplacements? currentReplacements : [];
}