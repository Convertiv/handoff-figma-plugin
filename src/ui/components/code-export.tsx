import React, { useMemo, useState } from "react";
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import prism from 'react-syntax-highlighter/dist/esm/styles/prism/prism';
import { ReactComponent as SquareBehindSquareIcon } from '../assets/icons/square-behind-square.svg';
import { ReactComponent as CircleCheckIcon } from '../assets/icons/circle-check.svg';
import * as Toast from '@radix-ui/react-toast';

SyntaxHighlighter.registerLanguage('javascript', javascript);

export interface ICodeExportProps {
  code: string;
  filename: string;
}

export const CodeExport: React.FunctionComponent<ICodeExportProps> = ({ code, filename }) => {
  const numberOfLines = useMemo(() => code.split("\n").length, [code]);
  const [toastOpen, setToastOpen] = useState(false);

  const copyToClipboard = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (toastOpen) setToastOpen(false);

    if (!navigator.clipboard) {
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

    setTimeout(() => setToastOpen(true), 100);
  };

  const downloadFile = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const blob = new Blob([code], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <SyntaxHighlighter language="javascript" style={prism} showLineNumbers={true}>
        {code}
      </SyntaxHighlighter>
      <div className="code-options">
        <p>Lines: {numberOfLines}</p>
        <p>{filename}</p>
        <a href="#" onClick={copyToClipboard}><SquareBehindSquareIcon />Copy</a>
        <a href="#" onClick={downloadFile}>Download</a>
      </div>
      <Toast.Provider>
        <Toast.Root open={toastOpen} onOpenChange={setToastOpen} className='ToastRoot' duration={1500}>
          <Toast.Title className='ToastTitle'></Toast.Title>
          <Toast.Description className='ToastDescription'><CircleCheckIcon /> Code copied to clipboard</Toast.Description>
        </Toast.Root>
        <Toast.Viewport className='ToastViewport' />
      </Toast.Provider>
    </div>
  );
};
