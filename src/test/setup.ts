import "@testing-library/jest-dom";

if (typeof window !== "undefined") Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// JSDOM has no layout observer; browser tests verify the actual rendered sizing.
if (!globalThis.ResizeObserver) {
 globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
 } as unknown as typeof ResizeObserver;
}
