import { ReactElement, useCallback, useMemo, useState } from "react";

interface ListMap<T> extends Map<number, { item: T, active: boolean }> {}

const mapToList = <T>(map: ListMap<T>, all = false): T[] => {
  // Convert the map to a multidimensional array, sort it by its numeric key, and return the array of active items
  const sortedMap = Array.from([...map.entries()].sort());
  const result: any[] = [];
  // We only want to return the active items
  sortedMap.forEach((item) => {
    if (all || item[1].active) {
      result.push(item[1].item);
    }
  });

  return result;
}

/**
 * Custom hook for managing lists of items with a update callback.
 * Can be used to manage lists of items with drag and drop, item toggling, and item updating.
 * Uses a map internally to keep track of item ordering regardless of item removal from the output list.
 * All items on the initial list are considered active by default, which can be overridden by providing a callback.
 * 
 * @param initialList Initial list of items.
 * @param listUpdateCallback Callback for handling updates using the filtered list.
 * @param isItemActive Callback for determining weather the item is active or not.
 * @returns List, map and handlers for toggling, reordering, and updating items.
 */
export function useListController<T = any>(
  initialList: T[],
  listUpdateCallback?: (list: T[]) => void,
  isItemActive?: (item: T) => boolean,
  itemUpdateCallback?: (newItem: T, active: boolean, index: number) => void,
) {
  if (initialList === undefined) {
    // Explicitly warn if the initial list is undefined.
    // E.g. could happen when passing in a list from the async useFigmaRpc on initial render.
    throw new Error('useListController: initialList is undefined');
  }
  const initialListMap: ListMap<T> = useMemo(() => new Map(initialList.map((item, index) => {
    return [index, {
      item,
      active: isItemActive ? isItemActive(item) : true,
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

  const updateItem = useCallback((newItem: T, active: boolean, index: number) => {
    itemUpdateCallback && itemUpdateCallback(newItem, active, index);
  }, [itemUpdateCallback]);

  const itemToggleHandler = useCallback((item: T) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, { item: T, active: boolean }>(prevListMap);
      const index = Array.from(newListMap.values()).findIndex((itemData) => itemData.item === item);
      const itemData = newListMap.get(index);
      newListMap.set(index, { item, active: !itemData.active });
      
      const updatedItem = newListMap.get(index);
      updateItem(updatedItem.item, updatedItem.active, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    
    });
  }, [initialList]);

  const itemOrderChangeHandler = useCallback((dragIndex: number, hoverIndex: number) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, { item: T, active: boolean }>(prevListMap);
      const dragItem = newListMap.get(dragIndex);
      newListMap.delete(dragIndex);
      newListMap.set(hoverIndex, dragItem);

      const updatedItem = newListMap.get(hoverIndex);
      updateItem(updatedItem.item, updatedItem.active, hoverIndex);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList]);

  const itemUpdateHandler = useCallback((newItem: T, index: number) => {
    setListMap((prevListMap) => {
      const newListMap = new Map<number, { item: T, active: boolean }>(prevListMap);
      newListMap.set(index, {
        ...newListMap.get(index), // Keep the active state
        item: newItem,
      });

      const updatedItem = newListMap.get(index);
      updateItem(updatedItem.item, updatedItem.active, index);
      updateListFromMap(newListMap);
      
      return newListMap;
    });
  }, [initialList]);

  const setUpdatedList = useCallback((newList: T[]) => {
    const newListMap = new Map<number, { item: T, active: boolean }>(newList.map((item) => {
      const index = newList.indexOf(item);
      return [index, {
        item,
        active: isItemActive ? isItemActive(item) : true,
      }];
    }));

    setListMap(newListMap);
    updateListFromMap(newListMap);
  }, [initialList]);

  const listIterator = useCallback((fn: (item: T, active: boolean, index: number) => ReactElement) => {
    const output: ReactElement[] = [];

    for (const [key, value] of listMap) {
      output.push(fn(value.item, value.active, key));
    }

    return output;
  }, [listMap]);

  const fullList = mapToList(listMap, true);

  return {
    list, // List of active items, sorted
    fullList, // List of all items from the initial list, sorted
    listMap, // Map of all items
    itemToggleHandler,
    itemOrderChangeHandler,
    itemUpdateHandler,
    setUpdatedList,
    listIterator,
  };
}