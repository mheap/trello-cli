import { textFlag } from "../src/stdin";
import { mockStdin } from "./mockStdin";

function parse(input: string): Promise<string | undefined> {
  return (textFlag() as any).parse(input, {}, {});
}

describe("textFlag", () => {
  it.each(["hello", "- item", "--", ""])(
    "returns %j without touching STDIN",
    async (input) => {
      const get = mockStdin(["from stdin"]);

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
    mockStdin(slow());

    expect(await parse("-")).toBe("first\nsecond");
  });

  it("decodes characters split across chunks", async () => {
    const bytes = Buffer.from("中文");
    mockStdin([bytes.subarray(0, 2), bytes.subarray(2)]);

    expect(await parse("-")).toBe("中文");
  });

  it("removes only trailing newlines", async () => {
    mockStdin(["\n  a\n\nb  \r\n\n"]);

    expect(await parse("-")).toBe("\n  a\n\nb  ");
  });

  it.each(["", "\n", " \n\t\n"])("rejects blank input %j", async (input) => {
    mockStdin([Buffer.from(input)]);

    await expect(parse("-")).rejects.toThrow("No text received on STDIN");
  });
});
