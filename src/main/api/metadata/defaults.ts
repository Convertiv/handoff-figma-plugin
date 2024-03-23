import { IComponentSetMetadata } from "../../../common/types";

type VariantGroupProperties = ComponentSetNode["variantGroupProperties"];
type Defaults= IComponentSetMetadata["defaults"];

export function getVariantDefaults(variantProperties: VariantGroupProperties, currentDefaults?: Defaults): Defaults {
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