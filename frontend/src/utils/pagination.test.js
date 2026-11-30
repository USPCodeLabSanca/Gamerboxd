import { describe, expect, it } from "vitest";
import { getPaginationPath } from "./pagination";

describe("getPaginationPath", () => {
  it("mantém a rota inicial", () => {
    expect(getPaginationPath("/lists/search", null)).toBe("/lists/search");
  });
  it.each([
    "http://localhost:8000/lists/search?search=RPG&cursor=abc%2B%3D",
    "http://backend:8000/lists/search?search=RPG&cursor=abc%2B%3D",
    "https://codelab.icmc.usp.br/gamerboxd/api/lists/search?search=RPG&cursor=abc%2B%3D",
    "/lists/search?search=RPG&cursor=abc%2B%3D",
    "?search=RPG&cursor=abc%2B%3D",
  ])("preserva os parâmetros de %s", (nextUrl) => {
    expect(getPaginationPath("/lists/search", nextUrl)).toBe("/lists/search?search=RPG&cursor=abc%2B%3D");
  });
  it("não segue o host ou o caminho retornado", () => {
    expect(getPaginationPath("/reviews/search/12", "https://example.org/other?cursor=abc")).toBe("/reviews/search/12?cursor=abc");
  });
});
