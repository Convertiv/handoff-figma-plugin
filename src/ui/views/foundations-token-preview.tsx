import React from "react";
import useRpcCall from "../hooks/useRpcCall";
import { getColorsTokenPreviewFromMain, getEffectsTokenPreviewFromMain, getTypographyTokenPreviewFromMain } from "../../common/messages/definitions";
import { ClipboardIcon } from '@radix-ui/react-icons';
import { CodeBlock } from "../components/codeblock";
import { RpcDefinition } from "../../common/messages/rpc";

export interface IFoundationsTokenPreviewViewProps {
  type: 'colors' | 'typography' | 'effects';
};

export const FoundationsTokenPreviewView: React.FunctionComponent<IFoundationsTokenPreviewViewProps> = ({ type }) => {
  let definition: RpcDefinition;
  switch (type) {
    case 'colors':
      definition = getColorsTokenPreviewFromMain;
      break;
    case 'typography':
      definition = getTypographyTokenPreviewFromMain;
      break;
    case 'effects':
      definition = getEffectsTokenPreviewFromMain;
      break;
  }
  const response = useRpcCall(definition, null, []);

  return (
    <div>
      <a style={{ display: 'none' }} href="#"><ClipboardIcon className="ClipboardIcon" /></a>
      {response && (
        <CodeBlock code={response.tokenPreview} />
      )}
    </div>
  );
};

export default FoundationsTokenPreviewView;