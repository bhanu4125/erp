import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { ifscValidationError, isValidAccountNumber, isValidIfsc } from "@/lib/bank";
import { BankTab, maskAccount } from "../bank-tab";
import { BankEditModal } from "../bank-edit-modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/bank" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("BankTab", () => {
  it("masks the account and shows bank details", async () => {
    expect(maskAccount("37482910564").endsWith("0564")).toBe(true);
    render(
      <ToastProvider>
        <BankTab />
      </ToastProvider>
    );
    expect(await screen.findByText("State Bank of India")).toBeInTheDocument();
    expect(screen.getByText("SBIN0123456")).toBeInTheDocument();
    expect(screen.getByText(/•+0564/)).toBeInTheDocument();
    expect(screen.getByText("Account Holder")).toBeInTheDocument();
    expect(screen.getByText(/VVIT Campus Branch/)).toBeInTheDocument();
  });

  it("toggles account number visibility", async () => {
    render(
      <ToastProvider>
        <BankTab />
      </ToastProvider>
    );
    const toggle = await screen.findByLabelText(/Show account number/i);
    await userEvent.click(toggle);
    expect(screen.getByText("37482910564")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/Hide account number/i));
    expect(screen.getByText(/•+0564/)).toBeInTheDocument();
  });

  it("validates IFSC and account formats via helpers", () => {
    expect(isValidIfsc("SBIN0123456")).toBe(true);
    expect(isValidIfsc("sbin0123456")).toBe(true);
    expect(isValidIfsc("SBIN1123456")).toBe(false);
    expect(ifscValidationError("BAD")).toMatch(/valid IFSC/i);
    expect(ifscValidationError("SBIN0123456")).toBeNull();
    expect(isValidAccountNumber("37482910564")).toBe(true);
    expect(isValidAccountNumber("123")).toBe(false);
  });
});

describe("BankEditModal", () => {
  it("validates IFSC/account and saves through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ bank: { bankName: "State Bank of India", bankAccount: "37482910564", bankIfsc: "SBIN0123456" } }),
    })));
    const onSaved = vi.fn();
    render(
      <ToastProvider>
        <BankEditModal open onClose={vi.fn()} bank={{ bankName: "", bankAccount: "", bankIfsc: "" }} onSaved={onSaved} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/Bank name/i), "State Bank of India");
    await userEvent.type(screen.getByLabelText(/Account number/i), "37482910564");
    await userEvent.type(screen.getByLabelText(/IFSC/i), "BAD");
    expect(screen.getByText(/Enter a valid IFSC/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save Bank Details" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/IFSC/i);

    await userEvent.clear(screen.getByLabelText(/IFSC/i));
    await userEvent.type(screen.getByLabelText(/IFSC/i), "SBIN0123456");
    await userEvent.click(screen.getByRole("button", { name: "Save Bank Details" }));
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ bankIfsc: "SBIN0123456" }));
  });
});
