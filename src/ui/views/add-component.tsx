import React, { useCallback, useEffect, useState } from "react";
import * as Separator from '@radix-ui/react-separator';
import useRpcCall from "../hooks/useRpcCall";
import { getComponentSetsFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import { ComponentSetsList } from "../components/lists/component-sets";
import figmaMessages from "../../common/messages/bus";
import { IHandoffComponentNode } from "../../common/types";

export interface IAddComponentViewProps {
}

export const AddComponentView: React.FunctionComponent<IAddComponentViewProps> = () => {
  const [isDirty, setIsDirty] = useState<boolean>(true);
  const componentSets = useRpcCall(getComponentSetsFromMain, null, [], isDirty);
  
  const componentSetUpdateHandler = useCallback((componentSet: IHandoffComponentNode, active: boolean) => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: componentSet.id,
      metadata: {
        ...componentSet.metadata,
        exposed: active,
      },
    }));
    setIsDirty(true);
  }, [componentSets]);

  useEffect(() => {
    setIsDirty(false);
  }, [componentSets]);
  
  return (
    <>
      <h2>Add Components</h2>
      <p>All component sets inside the current Figma file, select to add to Handoff.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      {componentSets && componentSets.length > 0 && (
        <ComponentSetsList
          componentSets={componentSets}
          componentSetUpdateHandler={componentSetUpdateHandler}
        />
      )}
      {componentSets && componentSets.length === 0 && (
        <p>No component sets found in the current Figma file.</p>
      )}
      {!componentSets && (
        <p>Loading components...</p>
      )}
    </>    
  );
};

export default AddComponentView;