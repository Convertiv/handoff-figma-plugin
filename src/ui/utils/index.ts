/**
 * Remove special characters and spaces from a string
 * @param text string
 * @returns string
 */
export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
};

/**
 * Capitalize the first letter of a string
 * @param text string
 * @returns string
 */
export const capitalize = (text: string) => {
  return text.charAt(0).toUpperCase() + text.substring(1).toLowerCase()
};