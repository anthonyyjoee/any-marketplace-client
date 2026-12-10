import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library only cleans up automatically when Vitest globals are on; they're off here.
afterEach(() => {
  cleanup();
});

// Radix Select captures the pointer and scrolls the chosen option into view; jsdom has neither.
const pointerAndScroll = {
  hasPointerCapture: () => false,
  setPointerCapture: () => undefined,
  releasePointerCapture: () => undefined,
  scrollIntoView: () => undefined,
};
// Files that run in Node instead of jsdom have no Element.
for (const [name, stub] of typeof Element === 'undefined' ? [] : Object.entries(pointerAndScroll)) {
  if (!(name in Element.prototype)) {
    Object.defineProperty(Element.prototype, name, { value: stub, configurable: true });
  }
}
