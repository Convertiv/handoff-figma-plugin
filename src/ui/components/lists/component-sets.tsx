import React, { useCallback, useMemo } from "react";
import { useListController } from "../../hooks/useListController";
import ComponentSetItem from "../items/component-set";
import { IHandoffComponentNode } from "../../../common/types";
import { usePluginContext } from "../../contexts/plugin-context";

export interface IComponentSetsListProps {
  componentSets: IHandoffComponentNode[];
  componentSetUpdateHandler: (componentSet: IHandoffComponentNode, active: boolean) => void;
}

export const ComponentSetsList: React.FunctionComponent<IComponentSetsListProps> = ({ componentSets, componentSetUpdateHandler }) => {
  const { components } = usePluginContext();
  const exposedComponentNodeIds = useMemo(() => components.map((component) => component.id), [components]);

  const isExposed = useCallback((component: IHandoffComponentNode) => {
    return exposedComponentNodeIds.includes(component.id);
  }, [componentSets, exposedComponentNodeIds]);

  const updateHandler = useCallback((component: IHandoffComponentNode, active) => {
    componentSetUpdateHandler(component, active);
  }, [componentSetUpdateHandler]);

  const { itemToggleHandler, listIterator } = useListController(componentSets, undefined, isExposed, updateHandler);


  return (
    <div>
      <ul className="add-component">
        {listIterator((componentSet, active, index) => (
          <ComponentSetItem
            component={componentSet}
            index={index}
            key={componentSet.name}
            checked={active}
            onCheckedChangeHandler={itemToggleHandler}
          />
        ), true)}
      </ul>
    </div>
  );
}