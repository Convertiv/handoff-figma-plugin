import { ReactElement, useCallback, useMemo, useState } from "react";

type ItemState<T> = { item: T, checked: boolean };
interface ListMap<T> extends Map<number, ItemState<T>> {}

const mapToList = <T>(map: ListMap<T>, all = false): T[] => {
  // Convert the map to a multidimensional array
  const sortedMap = Array.from([...map.entries()]);
  const result: any[] = [];
  // We only want to return the active items
  sortedMap.forEach((item) => {
    if (all || item[1].checked) {
      result.push(item[1].item);
    }
  });

  return result;
}

/**
 * Custom hook for managing lists of items with a update callback.
 * Can be used to manage lists of items with drag and drop, item toggling, and item updating.
 * Uses a map internally to keep track of item ordering regardless of item removal from the output list.
 * All items on the initial list are considered checked by default, which can be overridden by providing a callback.
 * 
 * @param initialList Initial list of items.
 * @param listUpdateCallback Callback for handling updates using the filtered list.
 * @param isItemChecked Callback for determining weather the item is checked or not.
 * @returns List, map and handlers for toggling, reordering, and updating items.
 */
export function useListController<T = any>(
  initialList: T[],
  listUpdateCallback?: (list: T[]) => void,
  isItemChecked?: (item: T) => boolean,
  itemUpdateCallback?: (newItem: T, checked: boolean, index: number) => void,
) {
  if (initialList === undefined) {
    // Explicitly warn if the initial list is undefined.
    // E.g. could happen when passing in a list from the async useFigmaRpc on initial render.
    throw new Error('useListController: initialList is undefined');
  }
  const initialListMap: ListMap<T> = useMemo(() => new Map(initialList.map((item, index) => {
    return [index, {
      item,
      checked: isItemChecked ? isItemChecked(item) : true,
    }];
  })), [initialList]);
  const [listMap, setListMap] = useState<ListMap<T>>(initialListMap);
  const [list, setList] = useState<T[]>(mapToList(initialListMap));
  
  const updateListFromMap = useCallback((listMap: ListMap<T>) => {
    const newList = mapToList(listMap);
    setList(newList);
    if (listUpdateCallback) {
      listUpdateCallback(newList);
    }
  }, [listUpdateCallback]);

  const updateItem = useCallback((newItem: T, checked: boolean, index: number) => {
    itemUpdateCallback && itemUpdateCallback(newItem, checked, index);
  }, [itemUpdateCallback]);

  const itemToggleHandler = useCallback((item: T) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, ItemState<T>>(prevListMap);
      const index = Array.from(newListMap.values()).findIndex((itemData) => itemData.item === item);
      const itemData = newListMap.get(index);
      newListMap.set(index, { item, checked: !itemData.checked });
      
      const updatedItem = newListMap.get(index);
      updateItem(updatedItem.item, updatedItem.checked, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    
    });
  }, [initialList, updateItem, updateListFromMap]);

  const itemAddHandler = useCallback((item: T, start = false) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, ItemState<T>>();
      let updatedItem: ItemState<T>;
      let index = 0;

      if (start) {
        newListMap.set(0, { item, checked: isItemChecked ? isItemChecked(item) : true });
        prevListMap.forEach((itemData, i) => {
          newListMap.set(i + 1, itemData);
        });
        updatedItem = newListMap.get(index);
      } else {
        prevListMap.forEach((itemData, i) => {
          newListMap.set(i, itemData);
        });
        const index = prevListMap.size;
        newListMap.set(index, { item, checked: isItemChecked ? isItemChecked(item) : true });
        updatedItem = newListMap.get(index);
      }
      
      updateItem(updatedItem.item, updatedItem.checked, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList, updateItem, updateListFromMap]);

  const itemRemoveHandler = useCallback((item: T) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, ItemState<T>>();
      let updatedItem: ItemState<T>;
      let index = 0;

      prevListMap.forEach((itemData) => {
        if (itemData.item !== item) {
          newListMap.set(index, itemData);
          index++;
        } else {
          updatedItem = itemData;
        }
      });
      
      updateItem(updatedItem.item, updatedItem.checked, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList, updateItem, updateListFromMap]);

  const itemOrderChangeHandler = useCallback((dragIndex: number, hoverIndex: number) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, ItemState<T>>(prevListMap);
      const dragItem = newListMap.get(dragIndex);
      newListMap.delete(dragIndex);
      newListMap.set(hoverIndex, dragItem);

      const updatedItem = newListMap.get(hoverIndex);
      updateItem(updatedItem.item, updatedItem.checked, hoverIndex);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList, updateItem, updateListFromMap]);

  const itemUpdateHandler = useCallback((newItem: T, index: number) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, ItemState<T>>(prevListMap);
      newListMap.set(index, {
        ...newListMap.get(index), // Keep the checked state
        item: newItem,
      });

      const updatedItem = newListMap.get(index);
      updateItem(updatedItem.item, updatedItem.checked, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList, updateItem, updateListFromMap]);

  const setUpdatedList = useCallback((newList: T[]) => {
    const newListMap = new Map<number, { item: T, checked: boolean }>(newList.map((item) => {
      const index = newList.indexOf(item);
      return [index, {
        item,
        checked: isItemChecked ? isItemChecked(item) : true,
      }];
    }));

    setListMap(newListMap);
    updateListFromMap(newListMap);
  }, [initialList, updateItem, updateListFromMap]);

  const listIterator = useCallback((fn: (item: T, checked: boolean, index: number) => ReactElement, reverse?) => {
    const output: ReactElement[] = [];

    for (const [key, value] of listMap) {
      output.push(fn(value.item, value.checked, key));
    }

    if (reverse) {
      output.reverse();
    }

    return output;
  }, [listMap, updateItem, updateListFromMap]);

  const fullList = mapToList(listMap, true);

  return {
    list, // List of active items, sorted
    fullList, // List of all items from the initial list, sorted
    listMap, // Map of all items
    itemRemoveHandler,
    itemAddHandler,
    itemToggleHandler,
    itemOrderChangeHandler,
    itemUpdateHandler,
    setUpdatedList,
    listIterator,
  };
}