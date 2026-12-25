import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '@workspace/ui/components/code-block';
import { useHighlightedCode } from '@workspace/ui/hooks/use-highlighted-code';

interface AgentsCodeProps {
  code: string;
  language: string;
}

export function AgentsCode({ code, language }: AgentsCodeProps) {
  const lines = useHighlightedCode(code, language);

  return (
    <CodeBlock>
      {language ? (
        <CodeBlockHeader>
          <CodeBlockTitle>{language}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      )}
      <CodeBlockContent wrap={!language}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
