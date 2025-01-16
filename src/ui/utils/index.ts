import { ComponentIntegration, ComponentIntegrationRecipe, ComponentIntegrationRecipePart, Exportable, IHandoffComponentNode } from "../../common/types";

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

/**
 * Returns a 5 character long hash of a string, hashing from the end of a string
 * Useful for list keys when you don't have unique ids but overlapping strings of variable length (e.g. path)
 * @param str
 */
export const stringHash = (str: string) => {
  let hash = 0;
  for (let i = str.length - 1; i >= 0; i--) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return hash.toString(36).slice(-5);
}

/**
 * Sorts list A based on the order of items in list B.
 * @param listA
 * @param listB
 * @returns
 */
export const sortAByB = <T>(listA: T[], listB: T[]): T[] => {
  // Create a map for quick index lookup of items in list B,
  // with a default value that's larger than any possible index for items not in B.
  const indexInB = new Map<T, number>();
  listB.forEach((item, index) => indexInB.set(item, index));

  // Sorting function: Sorts A based on the order in B.
  // Items not in B are moved to the end and maintain their original order.
  return listA.sort((a, b) => {
      const indexA = indexInB.has(a) ? indexInB.get(a) : listB.length;
      const indexB = indexInB.has(b) ? indexInB.get(b) : listB.length;
      return (indexA as number) - (indexB as number);
  });
}

/**
 * Removes an item from a specific index in an array and returns a new array.
 *
 * This function does not mutate the original array. Instead, it returns a new array
 * with the item at the specified index removed.
 *
 * @param list - The original array from which an item should be removed.
 * @param index - The index of the item to be removed.
 * @returns A new array with the item at the specified index removed.
 */
export const removeItemAtIndex = <T>(list: T[], index: number): T[] => [...list.slice(0, index), ...list.slice(index + 1)];

/**
 * Converts a list of strings to a dictionary/record where each item becomes both the key and the value.
 *
 * This function takes an array of strings and returns a dictionary (Record<string, string>)
 * where each string in the array is used as both the key and the value.
 *
 * @param list - The array of items to be converted into a dictionary.
 * @returns A dictionary (Record<string, string>) where each key-value pair is formed from the items in the list.
 */
export const listToRecord = <T>(list: T[]): Record<string, T> => list.reduce((acc, item) => ({ ...acc, [item.toString()]: item }), {});

/**
 * Flattens a nested object of type Record<string, Record<string, string>> to an array of tuples [string, string, string].
 * Each tuple contains the key of the main record, the key of the child record, and the value of the child record.
 *
 * @param input - The nested object to flatten.
 * @returns An array of tuples where each tuple is [mainRecordKey, childRecordKey, childRecordValue].
 */
export const flattenNestedStringRecord = (input: Record<string, Record<string, string>>): [string, string, string][] => {
  const result: [string, string, string][] = [];

  // Iterate through each key in the main record
  for (const mainKey in input) {
      if (input.hasOwnProperty(mainKey)) {
          const childRecord = input[mainKey];

          // Iterate through each key in the child record
          for (const childKey in childRecord) {
              if (childRecord.hasOwnProperty(childKey)) {
                  const value = childRecord[childKey];
                  result.push([mainKey, childKey, value]);
              }
          }
      }
  }

  return result;
}

/**
 * Checks if the first array contains all items from the second array.
 *
 * @template T The type of elements in the arrays.
 * @param {T[]} arr1 The array to be checked for containing all elements of `arr2`.
 * @param {T[]} arr2 The array whose elements need to be checked against `arr1`.
 * @returns {boolean} `true` if `arr1` contains all elements of `arr2`, otherwise `false`.
 */
export const arrayContainsArray = <T>(arr1: T[], arr2: T[]): boolean => {
  return arr2.every(item => arr1.includes(item));
};

/**
 * Checks if two arrays contain the same elements (regardless of order).
 *
 * This function will return `true` if both arrays have the same elements
 * in any order and `false` otherwise. The comparison is done by sorting
 * the arrays first and then comparing them element by element.
 *
 * @param arr1 - The first array to compare.
 * @param arr2 - The second array to compare.
 * @returns `true` if both arrays have the same elements, `false` otherwise.
 */
const arraysMatch = <T>(arr1: T[], arr2: T[]): boolean => {
  // If arrays have different lengths, they can't match.
  if (arr1.length !== arr2.length) {
      return false;
  }

  // Create sorted copies of the arrays for comparison.
  const sortedArr1 = [...arr1].sort();
  const sortedArr2 = [...arr2].sort();

  // Compare elements in the sorted arrays.
  for (let i = 0; i < sortedArr1.length; i++) {
      if (sortedArr1[i] !== sortedArr2[i]) {
          return false;
      }
  }

  // If all elements match, return true.
  return true;
}

/**
 * Checks if two objects contain the same properties and values.
 *
 * @param obj1 - The first object to compare.
 * @param obj2 - The second object to compare.
 * @returns `true` if the objects are equal, `false` otherwise.
 */
const objectsMatch = (obj1: any, obj2: any): boolean => {
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (!valuesMatch(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
};

/**
 * Checks if a value is an object.
 *
 * @param value - The value to check.
 * @returns `true` if the value is an object, `false` otherwise.
 */
const isObject = (value: any): boolean => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

/**
 * Checks if two values are equal, with special handling for arrays and objects.
 *
 * @param a - The first value to compare.
 * @param b - The second value to compare.
 * @returns `true` if the values are equal, `false` otherwise.
 */
export const valuesMatch = (a: any, b: any): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return arraysMatch(a, b);
  }

  if (isObject(a) && isObject(b)) {
    return objectsMatch(a, b);
  }

  return a === b;
};

/**
 * Helper for resolving the name of a component.
 *
 * @param component
 * @returns string
 */
export const getComponentName = (component: IHandoffComponentNode): string => {
  if (component.metadata.name && component.metadata.name.length > 0) {
    return component.metadata.name;
  } else {
    return component.name;
  }
}

/**
 * Debounce a callback function for a given delay
 * @param callback
 * @param delay
 * @returns
 */
export const debounce = <T extends (...args: Parameters<T>) => ReturnType<T>>(
	callback: T,
	delay: number
) => {
	let timer: ReturnType<typeof setTimeout>;
	return (...args: Parameters<T>) => {
		const p = new Promise<ReturnType<T> | Error>((resolve, reject) => {
			clearTimeout(timer);
			timer = setTimeout(() => {
				try {
					let output = callback(...args);
					resolve(output);
				} catch (err) {
					if (err instanceof Error) {
						reject(err);
					}
					reject(new Error(`An error has occurred:${err}`));
				}
			}, delay);
		});
		return p;
	};
}

/**
 * Generates a hash key for any given value, handling objects, arrays, and primitive types.
 *
 * @param {any} value - The value to generate a hash key for. Can be an object, array, or primitive type.
 * @returns {number} - A hash key representing the input value.
 */
export const getKeyOfValue = (value: any): number => {
  // Helper function to convert any value to a string representation
  const toString = (value: any): string => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value);
  };

  // DJB2 hash function
  const hashString = (str: string): number => {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return hash >>> 0;
  };

  // Convert the value to a string and hash it
  return hashString(toString(value));
};

/**
 * Generate a random string key for use in React lists
 * @returns random string
 */
export const generateItemKey = () => {
  return Math.random().toString(36).substring(7);
}

/**
 * Finds the first compatible recipe for a given component and integration.
 *
 * @param {IHandoffComponentNode | null} component - The Handoff Figma component node to check compatibility for.
 * @param {ComponentIntegration} integration - The integration containing recipes to check against.
 * @returns {{ recipe: ComponentIntegrationRecipe; errors: string[] }} The first compatible recipe and a list of compatibility errors.
 */
export const findFirstCompatibleRecipe = (
  component: IHandoffComponentNode | null,
  integration: ComponentIntegration | null
): {
  recipe: ComponentIntegrationRecipe;
  errors: string[];
} => {
  if (!integration) {
    return {
      recipe: null,
      errors: [`Integration was not provided.`],
    };
  }

  if (!integration.recipes) {
    return {
      recipe: null,
      errors: [`Selected integration does not contain any recipes.`],
    };
  }

  let result: ComponentIntegrationRecipe = null;
  let errors: string[] = [];

  integration.recipes?.forEach((recipe) => {
    if (result !== null) {
      return;
    }

    const recipeRequiredVariantProps = recipe.require?.variantProps;
    const recipeRequiredVariantValues = recipe.require?.variantValues;

    const variantGroupProperties = Object.keys(component.variantGroupProperties).map((p) => p.toLowerCase());

    const isCompatible =
      recipeRequiredVariantProps?.every((prop) => variantGroupProperties.includes(prop.toLowerCase())) ?? true;

    // Validate if variant properties are compatible
    if (!isCompatible) {
      errors.push(
        `This Figma component is not compatible with the "${
          integration.name
        }" integration recipe. The following variant properties required by the recipe were not found: ${recipeRequiredVariantProps.join(
          ', '
        )}`
      );
      return;
    }

    // Validate if variant property values are compatible
    if (recipeRequiredVariantValues) {
      for (const prop in recipeRequiredVariantValues) {
        const requiredVariantValues = recipeRequiredVariantValues[prop].map((v) => v.toLowerCase());

        if (!requiredVariantValues) {
          continue;
        }

        const componentVariantValues = (
          component.variantGroupProperties[
            Object.keys(component.variantGroupProperties).find((key) => key.toLowerCase() === prop.toLowerCase())
          ]?.values ?? []
        ).map((v) => v.toLowerCase());

        console.log(requiredVariantValues, componentVariantValues);

        if (!arrayContainsArray(componentVariantValues, requiredVariantValues)) {
          errors.push(
            `This Figma component is not compatible with the "${
              integration.name
            }" integration recipe. The '${prop}' variant property does not have one of the required values: ${requiredVariantValues.join(
              ', '
            )}`
          );
          return;
        }
      }
    }

    const recipeCssRootClass = recipe.cssRootClass || integration.common?.cssRootClass || '';
    const recipeParts = recipe.parts || integration.common?.parts || [];
    const recipeDefaults = recipe.defaults || {};
    const recipeReplaceRules = recipe.replaceRules || {};
    const recipeTokenNameSegments = recipe.tokenNameSegments || [];

    result = {
      ...recipe,
      cssRootClass: recipeCssRootClass,
      parts: recipeParts,
      defaults: recipeDefaults,
      replaceRules: recipeReplaceRules,
      tokenNameSegments: recipeTokenNameSegments,
    };
  });

  return {
    recipe: result,
    errors,
  };
};

/**
 * Finds the first recipe part by name within a given recipe.
 *
 * @param {string} name - The name of the recipe part to find.
 * @param {ComponentIntegrationRecipe | null} recipe - The recipe containing parts to search through.
 * @returns {ComponentIntegrationRecipePart | null} The first recipe part that matches the name, or null if not found.
 */
export const findFirstRecipePartByName = (
  name: string,
  recipe: ComponentIntegrationRecipe | null
): ComponentIntegrationRecipePart => {
  if (!recipe || !recipe.parts) {
    return null;
  }

  const results = recipe.parts
    ?.map((part: string | ComponentIntegrationRecipePart) => {
      return typeof part === 'string'
        ? {
            name: part,
            require: [],
          }
        : { name: part.name, require: part.require };
    })
    .filter((part) => {
      return part.name === name;
    });

  if (!results || results.length === 0) {
    return null;
  }

  return results[0];
};

export const isExportable = (exportable: string): exportable is Exportable => {
  return ['BACKGROUND', 'BORDER', 'SPACING', 'TYPOGRAPHY', 'FILL', 'EFFECT', 'OPACITY', 'SIZE'].includes(exportable);
};