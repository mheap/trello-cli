import { Readable } from "stream";
import { textFlag } from "../src/stdin";

const originalStdin = Object.getOwnPropertyDescriptor(process, "stdin")!;

function mockStdin(get: () => Readable) {
  Object.defineProperty(process, "stdin", { configurable: true, get });
}

function parse(input: string): Promise<string | undefined> {
  return (textFlag() as any).parse(input, {}, {});
}

afterEach(() => {
  Object.defineProperty(process, "stdin", originalStdin);
});

describe("textFlag", () => {
  it.each(["hello", "- item", "--", ""])(
    "returns %j without touching STDIN",
    async (input) => {
      const get = jest.fn(() => Readable.from(["from stdin"]));
      mockStdin(get);

      expect(await parse(input)).toBe(input);
      expect(get).not.toHaveBeenCalled();
    }
  );

  it("waits for slow input until EOF", async () => {
    async function* slow() {
      yield Buffer.from("first\n");
      await new Promise((resolve) => setTimeout(resolve, 100));
      yield Buffer.from("second\n");
    }
    mockStdin(() => Readable.from(slow()));

    expect(await parse("-")).toBe("first\nsecond");
  });

  it("decodes characters split across chunks", async () => {
    const bytes = Buffer.from("中文");
    mockStdin(() => Readable.from([bytes.subarray(0, 2), bytes.subarray(2)]));

    expect(await parse("-")).toBe("中文");
  });

  it("removes only trailing newlines", async () => {
    mockStdin(() => Readable.from(["\n  a\n\nb  \r\n\n"]));

    expect(await parse("-")).toBe("\n  a\n\nb  ");
  });

  it.each(["", "\n", " \n\t\n"])("rejects blank input %j", async (input) => {
    mockStdin(() => Readable.from([Buffer.from(input)]));

    await expect(parse("-")).rejects.toThrow("No text received on STDIN");
  });
});
