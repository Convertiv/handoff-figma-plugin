import React, { useCallback, useMemo } from "react";
import { useListController } from "../../hooks/useListController";
import ComponentSetItem from "../items/component-set";
import { IHandoffComponentNode } from "../../../common/types";
import { usePluginContext } from "../../contexts/plugin-context";

export interface IComponentSetsListProps {
  componentSets: IHandoffComponentNode[];
  componentSetUpdateHandler: (componentSet: IHandoffComponentNode) => void;
}

export const ComponentSetsList: React.FunctionComponent<IComponentSetsListProps> = ({ componentSets, componentSetUpdateHandler }) => {
  const { components } = usePluginContext();
  const exposedComponentNodeIds = useMemo(() => components.map((component) => component.id), [components]);
  const { list, itemToggleHandler } = useListController(exposedComponentNodeIds, );

  const componentSetToggleHandler = useCallback((component: IHandoffComponentNode, index: number) => {
    itemToggleHandler(component.id);
    componentSetUpdateHandler(component);
  }, [componentSetUpdateHandler, itemToggleHandler]);

  return (
    <div className="drag-and-drop">
      <ul>
        {componentSets && componentSets.map((componentSet, index) => (
          <ComponentSetItem
            component={componentSet}
            index={index}
            key={componentSet.name}
            checked={list.includes(componentSet.id)}
            onCheckedChangeHandler={componentSetToggleHandler}
          />
        ))}
      </ul>
    </div>
  );
}