import React, { useMemo } from "react";
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import prism from 'react-syntax-highlighter/dist/esm/styles/prism/prism';
import { ReactComponent as SquareBehindSquareIcon } from '../assets/icons/square-behind-square.svg';

SyntaxHighlighter.registerLanguage('css', css);

export interface ICodeProps {
  code: string;
}

export const CodeBlock: React.FunctionComponent<ICodeProps> = ({ code }) => {
  const numberOfLines = useMemo(() => code.split("\n").length, [code]);

  const clipboardClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!navigator.clipboard) {
      // Figma doesn't support navigator.clipboard
      const textArea = document.createElement('textarea');
      textArea.setAttribute('readonly', '');
      textArea.value = code;
      textArea.style.position = 'absolute';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    } else {
      navigator.clipboard.writeText(code);
    }
  };

  return (
    <div>
      <SyntaxHighlighter language="css" style={prism} showLineNumbers={true}>
          {code}
      </SyntaxHighlighter>
      <div className="code-options">
        <p>Lines: {numberOfLines}</p>
        <p>Language: CSS</p>
        <a href="#" onClick={clipboardClickHandler}><SquareBehindSquareIcon/>Copy code</a>
      </div>
    </div>
  );
};