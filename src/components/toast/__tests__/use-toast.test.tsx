import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { ToastProvider, useToast } from "../toast-provider";

function wrapper({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

describe("useToast hook", () => {
  it("shows and dismisses toasts through the context", () => {
    const { result } = renderHook(() => useToast(), { wrapper });
    expect(result.current.toasts).toHaveLength(0);
    act(() => { result.current.showToast("Success", "You Are Just Logged In!"); });
    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]?.message).toBe("You Are Just Logged In!");
    const id = result.current.toasts[0]?.id ?? -1;
    act(() => { result.current.dismissToast(id); });
    expect(result.current.toasts).toHaveLength(0);
  });

  it("throws when used outside ToastProvider", () => {
    expect(() => renderHook(() => useToast())).toThrow(/ToastProvider/);
  });
});
