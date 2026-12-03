import { Readable } from "stream";

const originalStdin = Object.getOwnPropertyDescriptor(process, "stdin")!;

afterEach(() => {
  Object.defineProperty(process, "stdin", originalStdin);
});

// Replaces process.stdin until the end of the current test. Returns the getter,
// so a test can assert that STDIN was never touched.
export function mockStdin(chunks: Iterable<any> | AsyncIterable<any>) {
  const stdin = Readable.from(chunks);
  const get = jest.fn(() => stdin);
  Object.defineProperty(process, "stdin", { configurable: true, get });
  return get;
}
