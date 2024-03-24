import { VariantDefaults, VariantGroupProperties } from "../../../common/types";


export function getUpdatedVariantDefaults(variantProperties: VariantGroupProperties, currentDefaults?: VariantDefaults): VariantDefaults {
  const hasDefaults =
    currentDefaults.defaults && Object.keys(currentDefaults.defaults).length > 0;

  if (!hasDefaults) {
    // Initialize default array of defaults
    const defaults = {}
    Object.entries(variantProperties).forEach(([variantProperty, data]) => {
      defaults[variantProperty] = data.values[0] ?? "";
    });

    return defaults;
  } else {
    // TODO: Properly handle new or non-existing variant properties
  }
}