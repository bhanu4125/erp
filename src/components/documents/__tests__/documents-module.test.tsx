import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { DocumentsTab } from "../documents-tab";
import { DocumentUploadModal } from "../document-upload-modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/documents" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("DocumentsTab", () => {
  it("renders documents with verified and pending badges", async () => {
    render(
      <ToastProvider>
        <DocumentsTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Aadhaar Card")).toBeInTheDocument();
    expect(screen.getAllByText("Verified")).toHaveLength(2);
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });
});

describe("DocumentUploadModal", () => {
  it("requires a name and uploads through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ document: { id: "d9", name: "Bonafide Certificate", category: "Academic", verified: false, fileUrl: "" } }),
    })));
    const onAdded = vi.fn();
    render(
      <ToastProvider>
        <DocumentUploadModal open onClose={vi.fn()} onAdded={onAdded} />
      </ToastProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: "Upload Document" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/required/i);
    await userEvent.type(screen.getByLabelText(/Document name/i), "Bonafide Certificate");
    await userEvent.click(screen.getByRole("button", { name: "Upload Document" }));
    expect(onAdded).toHaveBeenCalledWith(expect.objectContaining({ name: "Bonafide Certificate" }));
  });
});
