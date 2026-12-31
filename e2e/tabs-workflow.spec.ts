import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("profile tabs workflow", () => {
  test("attendance 75% calculator reacts to manual overrides", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/tabs/attendance");
    await expect(page.getByRole("heading", { name: /75% Safe-Bunk/i })).toBeVisible();
    await page.getByLabel(/Attended \(override\)/i).fill("30");
    await page.getByLabel(/Total classes \(override\)/i).fill("40");
    await expect(page.getByText("You can bunk", { exact: true })).toBeVisible();
    await page.getByLabel(/Attended \(override\)/i).fill("20");
    await expect(page.getByText("Classes needed", { exact: true })).toBeVisible();
    await expect(page.getByText("40 classes")).toBeVisible();
  });

  test("fees payment shows printable receipt", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/tabs/fees");
    await page.getByRole("button", { name: /Pay Pending Fee/i }).click();
    await expect(page.getByRole("dialog", { name: /Pay Pending Fee/i })).toBeVisible();
    await page.getByRole("radio", { name: /^UPI$/i }).click();
    await page.getByRole("button", { name: /Pay .* via UPI/i }).click();
    await expect(page.getByText("Fee Receipt")).toBeVisible();
    await expect(page.getByRole("button", { name: /Print/i })).toBeVisible();
  });

  test("book renewal extends due date by 14 days", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/tabs/books");
    await page.getByRole("button", { name: /Request Renewal/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Request Renewal/i })).toBeVisible();
    await page.getByRole("button", { name: /Renew for 14 Days/i }).click();
    await expect(page.getByText(/Book renewed for 14 more days/i)).toBeVisible();
  });

  test("leave application submits a pending request", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/tabs/leave");
    await page.getByRole("button", { name: /Apply for Leave/i }).click();
    await expect(page.getByRole("dialog", { name: /Apply for Leave/i })).toBeVisible();
    await page.getByLabel(/^From$/i).fill("2026-09-01");
    await page.getByLabel(/^To$/i).fill("2026-09-02");
    await page.getByLabel(/Reason/i).fill("Family function");
    await page.getByRole("button", { name: /Submit Request/i }).click();
    await expect(page.getByText(/Leave request submitted/i)).toBeVisible();
    await expect(page.getByText("Pending").first()).toBeVisible();
  });

  test("bank info update validates IFSC and saves", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/tabs/bank");
    await expect(page.getByText("State Bank of India")).toBeVisible();
    await page.getByRole("button", { name: /Edit Bank Details/i }).click();
    await expect(page.getByRole("dialog", { name: /Update Bank Details/i })).toBeVisible();
    await page.getByLabel(/IFSC/i).fill("SBIN0123456");
    await page.getByRole("textbox", { name: "Account number" }).fill("37482910564");
    await page.getByRole("button", { name: /Save Bank Details/i }).click();
    await expect(page.getByText(/Bank details updated/i)).toBeVisible();
  });
});
