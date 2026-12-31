import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { attendanceReportHtml, buildPrintableHtml, feeReceiptHtml, gradeCardHtml, hallTicketHtml } from "@/lib/pdf";
import { AnimatedCounter, CardHover, PageTransition, StaggerItem, StaggerList } from "../motion-primitives";
import { EmptyState, Skeleton, SkeletonList } from "../skeleton";
import { Modal } from "../modal";

describe("motion primitives", () => {
  it("renders page transition, stagger list and card hover children", async () => {
    render(
      <PageTransition>
        <StaggerList>
          <StaggerItem>First</StaggerItem>
          <StaggerItem>Second</StaggerItem>
        </StaggerList>
        <CardHover>
          <span>Hoverable card</span>
        </CardHover>
      </PageTransition>
    );
    expect(await screen.findByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    expect(screen.getByText("Hoverable card")).toBeInTheDocument();
  });

  it("animated counter exposes final value via aria-label", () => {
    render(<AnimatedCounter value={86.5} decimals={1} suffix="%" />);
    expect(screen.getByLabelText("86.5%")).toBeInTheDocument();
  });
});

describe("skeleton and empty states", () => {
  it("renders loading skeletons with status role", () => {
    render(<SkeletonList count={2} />);
    expect(screen.getByRole("status", { name: /loading/i })).toBeInTheDocument();
  });

  it("renders empty state and fires its action", async () => {
    const onAction = vi.fn();
    render(<EmptyState title="Nothing here" message="Try again later." actionLabel="Retry" onAction={onAction} />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onAction).toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("skeleton block is aria-hidden decoration", () => {
    const { container } = render(<Skeleton className="h-4 w-10" />);
    expect(container.querySelector("[aria-hidden]")).not.toBeNull();
  });
});

describe("pdf generator", () => {
  it("builds VVIT-branded documents for all four types", () => {
    const generic = buildPrintableHtml({ title: "T", heading: "Report", fields: [["Student", "A&B <x>"]], table: { headers: ["S"], rows: [["v"]] } });
    expect(generic).toContain("Vasireddy Venkatadri Institute of Technology");
    expect(generic).toContain("A&amp;B &lt;x&gt;");
    expect(hallTicketHtml({ studentName: "S", rollNumber: "23BQ1A05M7", branchSection: "CSE D", examination: "Mid-1", rows: [{ subject: "ML", date: "2026-09-14", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" }] })).toContain("Hall Ticket");
    expect(feeReceiptHtml({ studentName: "S", rollNumber: "R1", semester: "4-1", receiptNo: "RCPT-1", paid: 1000, rows: [{ category: "Tuition", amount: 85000 }] })).toContain("RCPT-1");
    expect(gradeCardHtml({ studentName: "S", rollNumber: "R1", semester: "3-2", sgpa: 8.9, rows: [{ subject: "OS", internal: 29, external: 68, total: 97, credits: 4, grade: "A+" }] })).toContain("Grade Card");
    expect(attendanceReportHtml({ studentName: "S", rollNumber: "R1", rows: [{ subject: "ML", present: 40, absent: 2, od: 1, total: 43, percentage: 95.3 }] })).toContain("Attendance Summary Report");
  });
});

describe("modal accessibility", () => {
  it("exposes dialog role, label and a labelled close button", async () => {
    render(
      <Modal open onClose={vi.fn()} title="Accessible Dialog">
        <p>Dialog body</p>
        <button type="button">Inside action</button>
      </Modal>
    );
    expect(await screen.findByRole("dialog", { name: "Accessible Dialog" })).toBeInTheDocument();
    expect(screen.getByLabelText("Close dialog")).toBeInTheDocument();
    expect(screen.getByText("Dialog body")).toBeInTheDocument();
  });
});

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) })));
});
