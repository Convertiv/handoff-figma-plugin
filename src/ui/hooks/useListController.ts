import { useCallback, useState } from "react";

// Custom hook for managing lists of items with a update callback
export function useListController<T = any>(initialList: T[], listUpdateHandler?: (list: T[]) => void) {
  const [list, setList] = useState(initialList);

  const itemToggleHandler = useCallback((item: T) => {
    setList((prevList) => {
      let newList: T[];
      const itemIndex = prevList.indexOf(item);

      if (itemIndex === -1) {
        newList = [...prevList, item];
      } else {
        newList = prevList.filter((_, index) => index !== itemIndex);
      }
      
      if (listUpdateHandler) {
        listUpdateHandler(newList);
      }
      return newList;
    });
  }, [initialList]);

  const itemOrderChangeHandler = useCallback((dragIndex: number, hoverIndex: number) => {
    setList((prevList) => {
      const newList = [...prevList];
      const dragItem = newList[dragIndex];
      newList.splice(dragIndex, 1);
      newList.splice(hoverIndex, 0, dragItem);

      if (listUpdateHandler) {
        listUpdateHandler(newList);
      }
      return newList;
    });
  }, [initialList]);

  const itemUpdateHandler = useCallback((newItem: T, index: number) => {
    setList((prevList) => {
      const newList = [...prevList];
      newList[index] = newItem;
      
      if (listUpdateHandler) {
        listUpdateHandler(newList);
      }
      return newList;
    });
  }, [
    initialList,
  ]);

  const setUpdatedList = useCallback((newList: T[]) => {
    setList(newList);
    
    if (listUpdateHandler) {
      listUpdateHandler(newList);
    }
  }, [initialList]);

  return {
    list,
    itemToggleHandler,
    itemOrderChangeHandler,
    itemUpdateHandler,
    setUpdatedList,
  };
}