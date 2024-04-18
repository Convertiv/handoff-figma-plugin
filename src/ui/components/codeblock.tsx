import React, { useMemo } from "react";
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
    <div>
      <div>{numberOfLines}</div>
      <SyntaxHighlighter language="css" style={light} showLineNumbers={true}>
          {code}
      </SyntaxHighlighter>
    </div>
  );
};