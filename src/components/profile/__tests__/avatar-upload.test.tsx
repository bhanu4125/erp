import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AvatarUpload } from "../avatar-upload";

describe("AvatarUpload", () => {
  it("falls back to the default silhouette avatar", () => {
    render(<AvatarUpload avatarUrl={null} name="TUMMA BHANU VENKATA PAVAN REDDY" />);
    expect(screen.getByLabelText(/Default avatar/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Upload profile photo/i })).toBeInTheDocument();
  });

  it("rejects non-image files", async () => {
    render(<AvatarUpload avatarUrl={null} name="Test Student" />);
    const input = screen.getByLabelText(/Profile photo file/i);
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/image file/i);
  });

  it("previews and persists an uploaded image as a data URL", async () => {
    const onAvatarChange = vi.fn();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true })));
    render(<AvatarUpload avatarUrl={null} name="Test Student" onAvatarChange={onAvatarChange} />);
    const input = screen.getByLabelText(/Profile photo file/i);
    const file = new File(["fake-image-bytes"], "photo.png", { type: "image/png" });
    await userEvent.upload(input, file);
    expect(await screen.findByAltText(/Profile photo of Test Student/)).toBeInTheDocument();
    expect(onAvatarChange).toHaveBeenCalledWith(expect.stringMatching(/^data:image\/png;base64,/));
  });
});
