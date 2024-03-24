import React from "react";
import * as Separator from '@radix-ui/react-separator';
import TokenStructuresList from "../components/lists/token-structures";
import PartsList from "../components/lists/parts";
import { IHandoffComponentNode } from "../../common/types";

export interface IComponentViewProps {
  component: IHandoffComponentNode;
}

export const ComponentView: React.FunctionComponent<IComponentViewProps> = ({ component }) => {
  return (
    <>
      <h2>{component.name}</h2>
      <p>{component.description}</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      <div className="content-split">
        <PartsList parts={component.metadata.parts} />
        <TokenStructuresList
          tokensNameList={component.metadata.tokenNameSegments}
          variantGroupProperties={component.variantGroupProperties}
        />
      </div>
    </>    
  );
};

export default ComponentView;