import React from 'react';
import {useThemeConfig} from '@docusaurus/theme-common';
import {
  CodeBlockContextProvider,
  createCodeBlockMetadata,
  useCodeWordWrap,
} from '@docusaurus/theme-common/internal';
import CodeBlockLayout from '@theme/CodeBlock/Layout';

const AUTO_LINE_NUMBER_THRESHOLD = 4;

function useCodeBlockMetadata(props) {
  const {prism} = useThemeConfig();
  const code = typeof props.children === 'string' ? props.children : '';
  const lineCount = code.replace(/\r?\n$/, '').split(/\r?\n/).length;

  let showLineNumbers = props.showLineNumbers;
  const hasMetastringOption = (props.metastring || '').includes('showLineNumbers');
  if (showLineNumbers === undefined && !hasMetastringOption) {
    showLineNumbers = lineCount >= AUTO_LINE_NUMBER_THRESHOLD ? true : undefined;
  }

  return createCodeBlockMetadata({
    code: props.children,
    className: props.className,
    metastring: props.metastring,
    magicComments: prism.magicComments,
    defaultLanguage: prism.defaultLanguage,
    language: props.language,
    title: props.title,
    showLineNumbers,
  });
}

// Same contract as the stock Docusaurus component, with line numbers enabled
// by default for blocks long enough to reference by line.
export default function CodeBlockString(props) {
  const metadata = useCodeBlockMetadata(props);
  const wordWrap = useCodeWordWrap();
  return (
    <CodeBlockContextProvider metadata={metadata} wordWrap={wordWrap}>
      <CodeBlockLayout />
    </CodeBlockContextProvider>
  );
}
