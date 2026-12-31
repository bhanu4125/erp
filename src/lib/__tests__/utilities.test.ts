import { describe, expect, it, vi } from "vitest";
import { createToken, hashPassword, verifyPassword, verifyToken } from "@/lib/auth";
import { classesNeededFor, overallPercentage, safeBunksFor } from "@/lib/attendance";
import { addDays, canRenew, fineForBook, formatDate, overdueDays, parseDate } from "@/lib/library";
import { buildFeeBreakdown, generateTransactionId } from "@/lib/fees";
import { computeCGPA } from "@/lib/summary";
import { buildMonthGrid } from "@/lib/calendar";
import { currentSlotIndex, WEEKLY_ROUTINE } from "@/lib/routine";
import { syllabusUnitsFor } from "@/lib/notes";
import { formatFileSize } from "@/lib/documents";
import { isValidIfsc, maskAccount } from "@/lib/bank";
import { downloadCsv } from "@/lib/csv";
import { openPrintWindow } from "@/lib/pdf";

describe("auth utilities", () => {
  it("hashes deterministically and verifies, rejects wrong passwords", () => {
    const hash = hashPassword("vvit1234");
    expect(hash).toBe(hashPassword("vvit1234"));
    expect(hash).not.toBe("vvit1234");
    expect(verifyPassword("vvit1234", hash)).toBe(true);
    expect(verifyPassword("nope", hash)).toBe(false);
    expect(verifyPassword("vvit1234", "short")).toBe(false);
  });

  it("round-trips tokens and rejects tampered/empty tokens", () => {
    const token = createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" });
    expect(verifyToken(token)?.rollNumber).toBe("23BQ1A05M7");
    expect(verifyToken(`${token}x`)).toBeNull();
    expect(verifyToken("")).toBeNull();
    expect(verifyToken(undefined)).toBeNull();
    expect(verifyToken("not-a-token")).toBeNull();
  });
});

describe("attendance calculator edges", () => {
  it("handles zero classes and exact 75% boundary", () => {
    expect(safeBunksFor(0, 0)).toBe(0);
    expect(classesNeededFor(0, 0)).toBe(0);
    expect(safeBunksFor(30, 40)).toBe(0); // exactly 75%
    expect(classesNeededFor(30, 40)).toBe(0);
    expect(safeBunksFor(31, 40)).toBe(1); // floor(31/.75)=41-40
    expect(classesNeededFor(20, 40)).toBe(40);
    expect(overallPercentage([])).toBe(0);
  });
});

describe("library date and fine utilities", () => {
  it("adds days across month boundaries and parses/formats dates", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(formatDate(parseDate("2026-09-05"))).toBe("2026-09-05");
  });

  it("computes fines at ₹2/day and renewal eligibility", () => {
    const today = new Date(2026, 7, 20); // 2026-08-20
    const book = { id: "b1", title: "T", author: "A", isbn: "x", issuedAt: "2026-08-01", dueAt: "2026-08-10", returnedAt: null, fine: 0, renewals: 0 };
    expect(overdueDays(book, today)).toBe(10);
    expect(fineForBook(book, today)).toBe(20);
    expect(fineForBook({ ...book, returnedAt: "2026-08-12", fine: 4 }, today)).toBe(4);
    expect(canRenew(book)).toBe(true);
    expect(canRenew({ ...book, renewals: 2 })).toBe(false);
    expect(canRenew({ ...book, returnedAt: "2026-08-12" })).toBe(false);
  });
});

describe("fees utilities", () => {
  it("builds partial and paid breakdowns", () => {
    const partial = buildFeeBreakdown(
      [{ semester: "4-1", category: "Tuition Fee", amount: 85000, reimbursement: 40000, paid: 10000, status: "Partial" }],
      "4-1"
    );
    expect(partial.netPayable).toBe(35000);
    expect(partial.status).toBe("Partial");
    const paid = buildFeeBreakdown(
      [{ semester: "4-1", category: "Tuition Fee", amount: 1000, reimbursement: 1000, paid: 0, status: "Paid" }],
      "4-1"
    );
    expect(paid.netPayable).toBe(0);
    expect(paid.status).toBe("Paid");
  });

  it("generates transaction ids with date prefix and sequence", () => {
    const id = generateTransactionId(new Date(2026, 8, 5));
    expect(id).toMatch(/^VVITTXN20260905\d{4}$/);
  });
});

describe("summary / calendar / routine utilities", () => {
  it("credit-weights CGPA", () => {
    expect(computeCGPA([{ semester: "1-1", sgpa: 8, credits: 20 }, { semester: "1-2", sgpa: 9, credits: 20 }])).toBe(8.5);
    expect(computeCGPA([{ semester: "1-1", sgpa: 10, credits: 10 }, { semester: "1-2", sgpa: 5, credits: 30 }])).toBe(6.25);
  });

  it("builds February grids (2026 non-leap = 28 days)", () => {
    const feb = buildMonthGrid(2026, 1).flat();
    expect(feb.filter((c) => c.inMonth)).toHaveLength(28);
    expect(feb.find((c) => c.date === "2026-02-28")?.inMonth).toBe(true);
  });

  it("current slot is start-inclusive and end-exclusive", () => {
    const monday = WEEKLY_ROUTINE[0];
    if (!monday) throw new Error("Monday routine missing");
    const at = (h: number, m: number) => currentSlotIndex(monday, new Date(2026, 8, 7, h, m));
    expect(at(9, 10)).toBe(0); // Period 1 starts
    expect(at(9, 9)).toBe(-1); // before college
    expect(at(10, 0)).toBe(1); // Period 2 starts exactly
    expect(at(16, 30)).toBe(-1); // after last slot ends
  });
});

describe("misc utilities", () => {
  it("generates syllabus for unknown subjects", () => {
    const units = syllabusUnitsFor({ subject: "Quantum Computing", semester: "4-1", title: "Intro", faculty: "F", fileUrl: "", bookmarked: false });
    expect(units).toHaveLength(5);
    expect(units.join(" ")).toContain("Quantum Computing");
  });

  it("formats file sizes at boundaries", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(1023)).toBe("1023 B");
    expect(formatFileSize(1024)).toBe("1.0 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.0 MB");
    expect(formatFileSize(-1)).toBe("0 B");
  });

  it("validates IFSC shapes and masks accounts", () => {
    expect(isValidIfsc("SBIN0123456")).toBe(true);
    expect(isValidIfsc("SBIN1123456")).toBe(false);
    expect(isValidIfsc("SBIN012345")).toBe(false);
    expect(maskAccount("1234")).toBe("1234");
    expect(maskAccount("12345678")).toBe("••••5678");
  });

  it("downloadCsv and openPrintWindow degrade safely without browser APIs", () => {
    expect(() => downloadCsv("x.csv", "a,b")).not.toThrow();
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    expect(openPrintWindow("<html></html>")).toBe(false);
    openSpy.mockRestore();
  });
});
