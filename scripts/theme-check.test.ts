import { describe, expect, it } from 'vitest';

import { findViolations } from './theme-check';

function matches(text: string): string[] {
  return findViolations('Example.tsx', text).map((violation) => violation.match);
}

describe('findViolations', () => {
  it('allows token classes and arbitrary variants', () => {
    const text = `<div className="bg-primary text-muted-foreground rounded-lg p-4 data-[state=open]:bg-accent [&_svg]:size-4" />`;

    expect(matches(text)).toEqual([]);
  });

  it('flags Tailwind palette colours when used for any colour utility', () => {
    const text = `<p className="bg-blue-600 text-gray-500 border-white hover:ring-red-500/50" />`;

    expect(matches(text)).toEqual([
      'bg-blue-600',
      'text-gray-500',
      'border-white',
      'ring-red-500/50',
    ]);
  });

  it('flags arbitrary values', () => {
    expect(matches(`<p className="p-[13px] rounded-[6px]" />`)).toEqual([
      'p-[13px]',
      'rounded-[6px]',
    ]);
  });

  it('flags hex colours and colour functions', () => {
    const text = `const color = '#333'; const other = 'rgb(0 0 0)'; const third = 'oklch(0.5 0.1 200)';`;

    expect(matches(text)).toEqual(['#333', 'rgb(', 'oklch(']);
  });

  it('reports the line number of each problem', () => {
    const [violation] = findViolations('Example.tsx', 'ok\n<p className="text-[#333]" />');

    expect(violation).toMatchObject({ line: 2, match: 'text-[#333]' });
  });
});
