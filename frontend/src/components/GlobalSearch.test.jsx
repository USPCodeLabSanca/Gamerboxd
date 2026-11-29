import { describe, it, expect } from "vitest";
import { parseSearch } from "./GlobalSearch";

describe("parseSearch", () => {
  it.each([
    ["Hollow Knight", "all", "Hollow Knight"],
    ["@neves", "members", "neves"],
    ["lista: RPG", "lists", "RPG"],
    ["jogo: Elden Ring", "games", "Elden Ring"],
    ["REVIEW: Celeste", "reviews", "Celeste"],
    ["lista: ", "lists", ""],
  ])("interpreta %s", (input, category, term) => {
    expect(parseSearch(input)).toEqual({ category, term });
  });
});
