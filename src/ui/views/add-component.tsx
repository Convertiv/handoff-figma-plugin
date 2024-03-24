import React, { useCallback, useEffect, useState } from "react";
import * as Separator from '@radix-ui/react-separator';
import useRpcCall from "../hooks/useRpcCall";
import { getComponentSetsFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import { ComponentSetsList } from "../components/lists/component-sets";
import figmaMessages from "../../common/messages/bus";

export interface IAddComponentViewProps {
}

export const AddComponentView: React.FunctionComponent<IAddComponentViewProps> = () => {
  const [isDirty, setIsDirty] = useState<boolean>(true);
  const componentSets = useRpcCall(getComponentSetsFromMain, null, isDirty);
  
  const componentSetUpdateHandler = useCallback((componentSet) => {
    // const now = performance.now();
    // figmaMessages.publish(setHandoffMetadataFromMain({
    //   node: componentSet,
    //   metadata: {
    //     ...componentSet.metadata,
    //     name: componentSet.name,
    //     exposed: !componentSet.metadata.exposed,
    //   },
    // }));
    // console.log(`Component set ${componentSet.name} updated in`, performance.now() - now, 'ms');
    setIsDirty(true);
  }, [componentSets]);

  useEffect(() => {
    setIsDirty(false);
  }, [componentSets]);
  
  return (
    <>
      <h2>Add Components</h2>
      <p>All components inside the current Figma file, select to add to Handoff.</p>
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