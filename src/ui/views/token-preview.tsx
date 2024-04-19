import React from "react";
import { IHandoffComponentNode } from "../../common/types";
import useRpcCall from "../hooks/useRpcCall";
import { getTokenPreviewFromMain } from "../../common/messages/definitions";
import { ClipboardIcon } from '@radix-ui/react-icons';
import { CodeBlock } from "../components/codeblock";

export interface ITokenPreviewViewProps {
  component: IHandoffComponentNode;
};

export const TokenPreviewView: React.FunctionComponent<ITokenPreviewViewProps> = ({ component }) => {
  const response = useRpcCall(getTokenPreviewFromMain, { componentSetId: component.id}, [component]);

  return (
    <div>
      <a style={{ display: 'none' }} href="#"><ClipboardIcon className="ClipboardIcon" /></a>
      {response && (
        <CodeBlock code={response.tokenPreview} />
      )}
    </div>
  );
};

export default TokenPreviewView;