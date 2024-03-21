import React, { forwardRef } from "react";
import * as Separator from '@radix-ui/react-separator';
import TokenStructuresList from "../components/lists/token-structures";
import PartsList from "../components/lists/parts";

interface ComponentViewProps {

}

export const ComponentView: React.FunctionComponent = forwardRef<HTMLDivElement, ComponentViewProps>(() => {

  return (
    <>
      <h2>Alerts</h2>
      <p>Used to communicate a state that affects a system, feature or page.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      <div className="content-split">
        <PartsList />
        <TokenStructuresList />
      </div>
    </>    
  );
});

export default ComponentView;