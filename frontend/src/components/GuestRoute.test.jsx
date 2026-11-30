import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import GuestRoute from "./GuestRoute";
import { useMe } from "../hooks/useAuth";

vi.mock("../hooks/useAuth", () => ({ useMe: vi.fn() }));

function renderRoute(path = "/") {
  return render(<MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/" element={<div>Landing</div>} />
        <Route path="/login" element={<div>Login</div>} />
        <Route path="/register" element={<div>Cadastro</div>} />
      </Route>
      <Route path="/feed" element={<div>Feed</div>} />
    </Routes>
  </MemoryRouter>);
}

describe("GuestRoute", () => {
  beforeEach(() => vi.resetAllMocks());
  it("exibe a landing para visitantes", () => {
    useMe.mockReturnValue({ data: null, isPending: false, isError: false });
    renderRoute();
    expect(screen.getByText("Landing")).toBeTruthy();
  });
  it.each(["/", "/login", "/register"])("redireciona usuário autenticado de %s ao feed", (path) => {
    useMe.mockReturnValue({ data: { user_id: "1" }, isPending: false, isError: false });
    renderRoute(path);
    expect(screen.getByText("Feed")).toBeTruthy();
  });
  it("não monta a landing enquanto verifica a sessão", () => {
    useMe.mockReturnValue({ isPending: true, isError: false });
    renderRoute();
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByText("Landing")).toBeNull();
  });
});
