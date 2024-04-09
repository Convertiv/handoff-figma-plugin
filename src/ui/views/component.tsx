import React, { useCallback } from "react";
import * as Separator from '@radix-ui/react-separator';
import TokenStructuresList from "../components/lists/token-structures";
import PartsList from "../components/lists/parts";
import { IComponentPart, IHandoffComponentNode } from "../../common/types";
import { getAllTokenNameSegmentsFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import figmaMessages from "../../common/messages/bus";
import { ReactComponent as CodeBracketsIcon } from '../assets/icons/code-brackets.svg';
import TokenPreviewView from "./token-preview";
import { setDebug } from "../../common/utilities";

const debug = setDebug(false);

export interface IComponentViewProps {
  component: IHandoffComponentNode;
}

export const ComponentView: React.FunctionComponent<IComponentViewProps> = ({ component }) => {
  const [ isPreviewing, setIsPreviewing ] = React.useState(false);
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties, [component]);
  const tokenNamesUpdateHandler = useCallback((tokenNames: string[]) => {
    debug.log('Token names updated', tokenNames);
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        tokenNameSegments: tokenNames,
      },
    }));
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

  const previewClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setIsPreviewing(!isPreviewing);
  };

  return (
    isPreviewing? (
      <>
        <h2>
          {component.name}
        </h2>
        <p>{component.description}</p>
        <a className="previewTrigger" href="#" onClick={previewClickHandler}><CodeBracketsIcon /></a>
        <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
        <TokenPreviewView component={component} />
      </>
    ) : (
      <>
        <h2>
          {component.name}
        </h2>
        <p>{component.description}</p>
        <a
          className="previewTrigger"
          href="#"
          onClick={previewClickHandler}
        >
          <CodeBracketsIcon />
        </a>
        <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
        <div className="content-split">
          <PartsList
            component={component}
            parts={component.metadata.parts}
            partsUpdateHandler={partsUpdateHandler}
          />
          { component.metadata.parts.length > 0 && availableTokenNames && (
            <TokenStructuresList
              tokensNameList={component.metadata.tokenNameSegments}
              availableTokenNames={availableTokenNames}
              tokenNamesUpdateHandler={tokenNamesUpdateHandler}
            />
          )}
        </div>
      </>    
    )
  );
};

export default ComponentView;