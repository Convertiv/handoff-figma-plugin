import React from "react";
import useRpcCall from "../hooks/useRpcCall";
import { getVariableCollectionCssFromMain } from "../../common/messages/definitions";
import { ClipboardIcon } from '@radix-ui/react-icons';
import { CodeBlock } from "../components/codeblock";

export interface IVariableTokenPreviewViewProps {
  id: string;
};

export const VariableTokenPreviewView: React.FunctionComponent<IVariableTokenPreviewViewProps> = ({ id }) => {
  const response = useRpcCall(getVariableCollectionCssFromMain, { collectionId: id }, []);

  return (
    <div>
      <a style={{ display: 'none' }} href="#"><ClipboardIcon className="ClipboardIcon" /></a>
      {response && (
        <CodeBlock code={response.css} />
      )}
    </div>
  );
};

export default VariableTokenPreviewView;