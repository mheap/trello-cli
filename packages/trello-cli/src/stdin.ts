import { Errors, Flags } from "@oclif/core";
import { text } from "node:stream/consumers";

// oclif's own `allowStdin` gives up after 10ms, which silently truncates slow or
// large input and passes "-" through when nothing has arrived yet. Read to EOF
// instead.
export const textFlag = Flags.custom<string>({
  parse: async (input) => {
    if (input !== "-") {
      return input;
    }

    const value = (await text(process.stdin)).replace(/[\r\n]+$/, "");

    // A failed upstream command must not blank out existing text.
    if (value.trim() === "") {
      throw new Errors.CLIError("No text received on STDIN");
    }

    return value;
  },
});
