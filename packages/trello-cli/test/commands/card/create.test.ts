import { runCommand } from "@oclif/test";
import Config from "@trello-cli/config";
import { ux } from "@oclif/core";
import { mockStdin } from "../../mockStdin";

const createCard = jest.fn();

jest.mock("trello.js", () => ({
  TrelloClient: jest.fn().mockImplementation(() => ({
    cards: { createCard },
  })),
}));

const mockGetBoardIdByName = jest.fn();
const mockGetListIdByBoardAndName = jest.fn();

jest.mock("@trello-cli/cache", () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      getBoardIdByName: mockGetBoardIdByName,
      getListIdByBoardAndName: mockGetListIdByBoardAndName,
    })),
  };
});

beforeEach(() => {
  jest
    .spyOn(Config.prototype, "getToken")
    .mockImplementation(() => Promise.resolve("fake_token"));
  jest
    .spyOn(Config.prototype, "getApiKey")
    .mockImplementation(() => Promise.resolve("fake_api_key"));
  jest.spyOn(ux, "stdout").mockImplementation(() => {});

  createCard.mockReset().mockResolvedValue({ id: "card123" });
  mockGetBoardIdByName.mockReset().mockResolvedValue("board123");
  mockGetListIdByBoardAndName.mockReset().mockResolvedValue("list123");
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("card:create", () => {
  it("reads the description from STDIN", async () => {
    mockStdin(["line one\nline two\n"]);

    const { error } = await runCommand([
      "card:create",
      "--board", "MyBoard",
      "--list", "ToDo",
      "--name", "TestCard",
      "--description", "-",
    ]);

    expect(error).toBeUndefined();
    expect(createCard).toHaveBeenCalledWith(
      expect.objectContaining({
        idList: "list123",
        name: "TestCard",
        desc: "line one\nline two",
      })
    );
  });
});
