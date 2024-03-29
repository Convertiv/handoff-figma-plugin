import React from "react";
import { IHandoffComponentNode } from "../../common/types";
import useRpcCall from "../hooks/useRpcCall";
import { getTokenPreviewFromMain } from "../../common/messages/definitions";
import { TextArea } from "@radix-ui/themes";
import { ClipboardIcon } from '@radix-ui/react-icons';

export interface ITokenPreviewViewProps {
  component: IHandoffComponentNode;
};

export const TokenPreviewView: React.FunctionComponent<ITokenPreviewViewProps> = ({ component }) => {
  const response = useRpcCall(getTokenPreviewFromMain, { componentSetId: component.id}, [component]);
  const textAreaRef = React.useRef<HTMLTextAreaElement>(null);
  const clipboardClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!navigator.clipboard) {
      textAreaRef.current?.select();
      document.execCommand('copy');
      textAreaRef.current?.setSelectionRange(0, 0);
      textAreaRef.current?.blur();
    } else {
      navigator.clipboard.writeText(response.tokenPreview);
    }
  };

  return (
    <div>
      <a href="#" onClick={clipboardClickHandler}><ClipboardIcon className="ClipboardIcon" /></a>
      {response && (
        <TextArea
          className="TextAreaRoot"
          value={response.tokenPreview}
          style={{ height: 300 }}
          ref={textAreaRef}
          readOnly
        />
      )}
    </div>
  );
};

export default TokenPreviewView;