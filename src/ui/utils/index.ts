import { IHandoffComponentNode } from "../../common/types";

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
 * Generate a random string key for use in React lists
 * @returns random string
 */
export const generateItemKey = () => {
  return Math.random().toString(36).substring(7);
}