import React, { useMemo } from "react";
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import css from "react-syntax-highlighter/dist/esm/languages/hljs/css";
import light from "react-syntax-highlighter/dist/esm/styles/hljs/stackoverflow-light";
import { ReactComponent as SquareBehindSquareIcon } from '../assets/icons/square-behind-square.svg';

SyntaxHighlighter.registerLanguage('css', css);

export interface ICodeProps {
  code: string;
}

export const CodeBlock: React.FunctionComponent<ICodeProps> = ({ code }) => {
  const numberOfLines = useMemo(() => code.split("\n").length, [code]);

  return (
    <div>
      <SyntaxHighlighter language="css" style={light} showLineNumbers={true}>
          {code}
      </SyntaxHighlighter>
      <div className="code-options">
        <p>Lines: {numberOfLines}</p>
        <p>Language: CSS</p>
        <a href="#"><SquareBehindSquareIcon/>Copy code</a>
      </div>
    </div>
  );
};