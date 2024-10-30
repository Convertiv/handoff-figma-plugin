import React from "react";
import useRpcCall from "../hooks/useRpcCall";
import { getAllVariableCollectionsCssFromMain, getVariableCollectionCssFromMain } from "../../common/messages/definitions";
import { ClipboardIcon } from '@radix-ui/react-icons';
import { CodeBlock } from "../components/codeblock";

export interface IVariableTokenPreviewViewProps {
  id?: string;
  all?: boolean;
};
  
export const VariableTokenPreviewView: React.FunctionComponent<IVariableTokenPreviewViewProps> = ({ id, all }) => {
  let response: { css: string } | null = null;

  if (!id && !all) {
    throw new Error("Either id or all flag must be provided");
  }

  if (all) {
    response = useRpcCall(getAllVariableCollectionsCssFromMain, null, []);
  } else {
    response = useRpcCall(getVariableCollectionCssFromMain, { collectionId: id }, []);
  }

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