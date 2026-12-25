import { type Components, Streamdown } from 'streamdown';

import { AgentsCode } from '@workspace/agents/components/agents-code';
import { useMath } from '@workspace/agents/hooks/use-math';
import { formatMath } from '@workspace/agents/utils/format-math';
import { cn } from '@workspace/ui/lib/utils';

// Plain Tags Get Their Style From Typeset
const components: Components = {
  ul: 'ul',
  ol: 'ol',
  li: 'li',
  blockquote: 'blockquote',
  inlineCode: ({ children }) => <code>{children}</code>,
  pre: ({ node, children }) => {
    const code = node?.children[0];
    if (code?.type !== 'element') return <pre>{children}</pre>;

    const language = /language-([^\s,]+)/.exec(String(code.properties.className ?? ''))?.[1] ?? '';
    const text = code.children.map((child) => (child.type === 'text' ? child.value : '')).join('');

    return (
      <AgentsCode
        code={text.trimEnd()}
        language={language}
      />
    );
  },
  table: ({ children }) => (
    <div className="typeset-scroll">
      <table>{children}</table>
    </div>
  ),
  thead: 'thead',
  tbody: 'tbody',
  tr: 'tr',
  th: 'th',
  td: 'td'
};

interface AgentsTextProps {
  text: string;
  streaming: boolean;
  className?: string;
}

export function AgentsText({ text, streaming, className }: AgentsTextProps) {
  const content = formatMath(text);
  const math = useMath(content);

  return (
    <Streamdown
      className={cn('typeset [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden', className)}
      components={components}
      plugins={{ math }}
      isAnimating={streaming}
      linkSafety={{ enabled: false }}
    >
      {content}
    </Streamdown>
  );
}
