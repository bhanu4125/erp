import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ToastProvider, useToast } from "../toast-provider";

function Trigger() {
  const { showToast } = useToast();
  return (
    <button type="button" onClick={() => showToast("Success", "You Are Just Logged In!")}>
      fire
    </button>
  );
}

describe("ToastProvider", () => {
  it("renders the exact VVIT login success toast", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    await userEvent.click(screen.getByText("fire"));
    const toast = await screen.findByTestId("toast");
    expect(toast).toHaveTextContent("Success");
    expect(toast).toHaveTextContent("You Are Just Logged In!");
    expect(toast.className).toContain("bg-toastGreen");
  });

  it("dismisses a toast via its close button", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    await userEvent.click(screen.getByText("fire"));
    await screen.findByTestId("toast");
    await userEvent.click(screen.getByLabelText("Dismiss notification"));
    await waitFor(() => expect(screen.queryByTestId("toast")).toBeNull());
  });
});
