import { useEffect, useState } from 'react';

import type { MathPlugin } from 'streamdown';

// Load Formulas on First Use
export function useMath(text: string) {
  const [math, setMath] = useState<MathPlugin>();
  const needed = text.includes('$$');

  useEffect(() => {
    if (!needed) return;
    import('@workspace/agents/lib/math').then((module) => setMath(module.math)).catch(() => {});
  }, [needed]);

  return math;
}
