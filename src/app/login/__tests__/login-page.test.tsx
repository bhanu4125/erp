import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import LoginPage from "../page";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));

describe("LoginPage", () => {
  it("renders VVIT branding and the credential form", () => {
    render(<LoginPage />);
    expect(screen.getByRole("heading", { name: "VVIT" })).toBeInTheDocument();
    expect(screen.getByText(/Vasireddy Venkatadri Institute Of Technology/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Roll Number/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Use Demo Login/i })).toBeInTheDocument();
  });

  it("shows an error when login is rejected", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({ error: "Invalid roll number or password" }) })));
    render(<LoginPage />);
    await userEvent.type(screen.getByLabelText(/Roll Number/), "23BQ1A05M7");
    await userEvent.type(screen.getByLabelText(/Password/), "badpass");
    await userEvent.click(screen.getByRole("button", { name: /^Login$/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid roll number or password");
  });

  it("redirects to the dashboard on demo login success", async () => {
    push.mockClear();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ user: {} }) })));
    render(<LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: /Use Demo Login/i }));
    expect(await screen.findByText(/Demo password/i)).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/dashboard?loggedIn=true");
  });
});
