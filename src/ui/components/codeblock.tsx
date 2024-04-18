import React, { useMemo } from "react";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import css from "react-syntax-highlighter/dist/esm/languages/hljs/css";
import light from "react-syntax-highlighter/dist/esm/styles/hljs/stackoverflow-light";

SyntaxHighlighter.registerLanguage('css', css);

export interface ICodeProps {
  code: string;
}

export const CodeBlock: React.FunctionComponent<ICodeProps> = ({ code }) => {
  const numberOfLines = useMemo(() => code.split("\n").length, [code]);

  return (
    <ScrollArea.Root className="ScrollAreaRoot" style={{ height: 330, width: 570, overflow: "hidden", fontSize: "small" }}>
      <ScrollArea.Viewport className="ScrollAreaViewport">
        <div>{numberOfLines}</div>
        <SyntaxHighlighter language="css" style={light} showLineNumbers={true}>
            {code}
        </SyntaxHighlighter>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="ScrollAreaScrollbar" orientation="vertical">
        <ScrollArea.Thumb className="ScrollAreaThumb" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
};