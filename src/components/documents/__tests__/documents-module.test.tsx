import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { formatFileSize, isImagePreview } from "@/lib/documents";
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
    expect(screen.getByText("SSC Memo")).toBeInTheDocument();
    expect(screen.getByText("Intermediate Memo")).toBeInTheDocument();
    expect(screen.getByText("College ID")).toBeInTheDocument();
    expect(screen.getByText("Bonafide Certificate")).toBeInTheDocument();
    expect(screen.getAllByText("Verified")).toHaveLength(3);
    expect(screen.getAllByText("Pending")).toHaveLength(2);
  });

  it("opens the document viewer for a vault card", async () => {
    render(
      <ToastProvider>
        <DocumentsTab />
      </ToastProvider>
    );
    await userEvent.click(await screen.findByLabelText(/View Aadhaar Card/i));
    expect(await screen.findByText("Document Viewer")).toBeInTheDocument();
    expect(screen.getByText(/Metadata only/)).toBeInTheDocument();
  });

  it("formats file sizes and detects image previews", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(isImagePreview("data:image/png;base64,xx")).toBe(true);
    expect(isImagePreview("https://example.com/cert.pdf")).toBe(false);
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

  it("shows file metadata when a file is chosen", async () => {
    render(
      <ToastProvider>
        <DocumentUploadModal open onClose={vi.fn()} onAdded={vi.fn()} />
      </ToastProvider>
    );
    const file = new File(["hello"], "bonafide.pdf", { type: "application/pdf" });
    await userEvent.upload(screen.getByLabelText(/Choose document file/i), file);
    expect(await screen.findByText(/bonafide\.pdf/)).toBeInTheDocument();
  });
});
