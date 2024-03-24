import { TokenNameSegments, VariantPropertyNames } from "../../../common/types";


/**
 * Compile a complete list of token name segments possible for the given variant properties.
 * @param variantGroupProperties 
 * @returns 
 */
export function getAllTokenNameSegments(variantNames: VariantPropertyNames): TokenNameSegments {
  const segments = [
    "${Component}",
    ...variantNames.map(
      (variant) => "${Variant." + variant + "}"
    ),
    "${Part}",
    "${Property}",
  ];

  return segments;
}

/**
 * Remove token name segments that are no longer valid due to changes in the variant properties.
 * 
 * @param segments 
 * @param variantGroupProperties 
 * @returns 
 */
export function removeStaleVariantTokenNameSegments(segments: TokenNameSegments, variantNames: VariantPropertyNames): TokenNameSegments {
  
  // Filter out segments that are not avaialble in the variant properties
  return segments.filter((segment) => {
    const segmentVariantNameMatch = segment.match(/\${Variant\.(\w+\s*\w*)}/);
    if (segmentVariantNameMatch) {
      return variantNames.includes(segmentVariantNameMatch[1]);
    } else {
      return true;
    }
  });
}

/**
 * General token name segments accessor, ensuring that the segments are up-to-date with the available variant properties.
 * Available variant properties in the Figma file can change regardless of use of the Handoff plugin.
 * Initializes the token name segments if they are not already set.
 * 
 * @param variantGroupProperties 
 * @param currentSegments 
 * @returns 
 */
export function getUpdatedTokenNameSegments(variantNames: VariantPropertyNames, currentSegments?: TokenNameSegments): TokenNameSegments  {

  const hasTokenNameSegments =
    currentSegments && currentSegments.length > 0;

  if (!hasTokenNameSegments) {
    return getAllTokenNameSegments(variantNames);
  } else {
    return removeStaleVariantTokenNameSegments(currentSegments, variantNames);
  }
}