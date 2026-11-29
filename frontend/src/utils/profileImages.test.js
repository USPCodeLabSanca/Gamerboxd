import { describe, expect, it } from "vitest";
import { getAvatarUrl, getBannerUrl } from "./profileImages";

describe("profileImages", () => {
  it("resolve os identificadores usando a base do Vite", () => {
    expect(getAvatarUrl("avatar1")).toBe(import.meta.env.BASE_URL + "presets/avatares/avatar1.png");
    expect(getAvatarUrl("avatar14")).toBe(import.meta.env.BASE_URL + "presets/avatares/avatar14.png");
    expect(getBannerUrl("banner16")).toBe(import.meta.env.BASE_URL + "presets/banners/banner16.png");
  });
  it("rejeita identificadores inválidos", () => {
    for (const value of [null, "", "avatar15", "../avatar1", "/presets/avatares/avatar1.png"]) {
      expect(getAvatarUrl(value)).toBeNull();
    }
    expect(getBannerUrl("banner17")).toBeNull();
  });
});
