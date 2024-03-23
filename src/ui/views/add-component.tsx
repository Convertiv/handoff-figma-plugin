import React, { Component } from "react";
import * as Separator from '@radix-ui/react-separator';
import useRpcCall from "../hooks/useRpcCall";
import { getComponentSetsFromMain } from "../../common/messages/definitions";
import ComponentItem from "../components/lists/items/component";

export interface IAddComponentViewProps {
}

export const AddComponentView: React.FunctionComponent<IAddComponentViewProps> = () => {
  const componentSets = useRpcCall(getComponentSetsFromMain);
  
  return (
    <>
      <h2>Add Components</h2>
      <p>All components inside the current Figma file, select to add to Handoff.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      <div className="drag-and-drop">
        <ul>
          {componentSets && componentSets.map((componentSet) => (
            <ComponentItem
              component={componentSet}
              key={componentSet.name}
              checked={componentSet.metadata.exposed}
            />
          ))}
        </ul>
      </div>
    </>    
  );
};

export default AddComponentView;