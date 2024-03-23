import { IComponentSetMetadata } from "../../../common/types";

type Segments = IComponentSetMetadata["tokenNameSegments"];
type VariantGroupProperties = ComponentSetNode["variantGroupProperties"];
type VariantProps = string[];

/**
 * Initialize default token name segments array
 * @param variants 
 * @returns 
 */
export function initializeTokenNameSegments(variants: VariantProps): VariantProps {
  const segments = [
    "${Component}",
    ...variants.map(
      (propery) => "${Variant." + propery + "}"
    ),
    "${Part}",
    "${Property}",
  ];

  return segments;
}

export function updateTokenNameSegments(segments: Segments, variants: VariantProps): Segments {

  // Construct array of variant props currently used as token name segments
  const tokenNameVariantSegments = segments
    .map((segment) => {
      const match = segment.match(/\${Variant\.(\w+\s*\w*)}/);
      return match ? match[1] : null;
    })
    .filter((segment) => segment !== null);

  // Append new variant properties as token name segments (if any)
  const variantPropertiesToAdd = variants.filter(
    (variant) => !tokenNameVariantSegments.includes(variant)
  );

  if (variantPropertiesToAdd.length > 0) {
    variantPropertiesToAdd.forEach((variant) =>
      segments.push("${Variant." + variant + "}")
    );
  }

  // Remove non-existing variant properties from token name segments (if any)
  const variantPropertiesToRemove = tokenNameVariantSegments.filter(
    (segment) => !variants.includes(segment!)
  );

  if (variantPropertiesToRemove.length > 0) {
    segments = segments.filter(
      (segment) => {
        const match = segment.match(/\${Variant\.(\w+\s*\w*)}/);
        return !match || !variantPropertiesToRemove.includes(match[1]);
      }
    );
  }

  return segments;
}

export function getTokenNameSegments(variantGroupProperties: VariantGroupProperties, currentSegments?: Segments): Segments  {
  const variants = Object.keys(variantGroupProperties);

  const hasTokenNameSegments =
    currentSegments && currentSegments.length > 0;

  if (!hasTokenNameSegments) {
    return initializeTokenNameSegments(variants);
  } else {
    return updateTokenNameSegments(currentSegments, variants);
  }
}