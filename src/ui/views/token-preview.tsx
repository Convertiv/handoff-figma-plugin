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
  const clipboardClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!navigator.clipboard) {
      // Figma doesn't support navigator.clipboard
      const textArea = document.createElement('textarea');
      textArea.setAttribute('readonly', '');
      textArea.value = response.tokenPreview;
      textArea.style.position = 'absolute';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    } else {
      navigator.clipboard.writeText(response.tokenPreview);
    }
  };

  return (
    <div>
      <a style={{ display: 'none' }} href="#" onClick={clipboardClickHandler}><ClipboardIcon className="ClipboardIcon" /></a>
      {response && (
        <CodeBlock code={response.tokenPreview} />
      )}
    </div>
  );
};

export default TokenPreviewView;