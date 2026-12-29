import { useEffect, useState } from 'react';

import type { MathPlugin } from 'streamdown';

// Load on First Use
export function useMath(text: string) {
  const [math, setMath] = useState<MathPlugin>();
  const hasMath = text.includes('$$');

  useEffect(() => {
    if (!hasMath) return;
    import('@workspace/agents/lib/math').then((module) => setMath(module.math)).catch(() => {});
  }, [hasMath]);

  return math;
}
