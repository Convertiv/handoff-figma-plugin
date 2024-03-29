import React, { useCallback } from "react";
import * as Separator from '@radix-ui/react-separator';
import TokenStructuresList from "../components/lists/token-structures";
import PartsList from "../components/lists/parts";
import { IComponentPart, IHandoffComponentNode } from "../../common/types";
import { getAllTokenNameSegmentsFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import figmaMessages from "../../common/messages/bus";

export interface IComponentViewProps {
  component: IHandoffComponentNode;
}

export const ComponentView: React.FunctionComponent<IComponentViewProps> = ({ component }) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties);
  const tokenNamesUpdateHandler = useCallback((tokenNames: string[]) => {
    console.log('Token names updated:', tokenNames);
  }, [component]);

  const partsUpdateHandler = useCallback((parts: IComponentPart[]) => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        parts,
      },
    }));
  }, [component]);

  return (
    <>
      <h2>{component.name}</h2>
      <p>{component.description}</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      <div className="content-split">
        <PartsList
          component={component}
          parts={component.metadata.parts}
          partsUpdateHandler={partsUpdateHandler}
        />
        { availableTokenNames && (
          <TokenStructuresList
            tokensNameList={component.metadata.tokenNameSegments}
            availableTokenNames={availableTokenNames}
            tokenNamesUpdateHandler={tokenNamesUpdateHandler}
          />
        )}
      </div>
    </>    
  );
};

export default ComponentView;