import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("power features", () => {
  test("Ctrl+K command palette navigates to Bank tab", async ({ page }) => {
    await login(page);
    await page.keyboard.press("Control+k");
    const input = page.getByLabel("Search commands");
    await expect(input).toBeVisible();
    await input.fill("bank");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/tabs\/bank/);
    await expect(page.getByRole("button", { name: /Show account number/i })).toBeVisible();
  });

  test("Cmd+K opens palette and Escape closes it", async ({ page }) => {
    await login(page);
    await page.keyboard.press("Control+k");
    await expect(page.getByLabel("Search commands")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByLabel("Search commands")).toBeHidden();
  });

  test("notification center mark all read clears unread", async ({ page }) => {
    await login(page);
    await page.getByLabel(/Notifications, \d+ unread/i).click();
    await expect(page.getByLabel("Notification center")).toBeVisible();
    await page.getByRole("button", { name: /Mark all read/i }).click();
    await expect(page.getByLabel(/Notifications, 0 unread/i)).toBeVisible();
    await expect(page.getByText("0 unread")).toBeVisible();
  });

  test("counsellor chat drawer sends a message", async ({ page }) => {
    await login(page);
    await page.getByLabel(/Open counsellor chat/i).click();
    const drawer = page.getByRole("complementary", { name: "Counsellor chat" });
    await expect(drawer).toBeVisible();
    await drawer.getByLabel(/Message your counsellor/i).fill("E2E hello counsellor");
    await drawer.getByRole("button", { name: /Send/i }).click();
    await expect(drawer.getByText("E2E hello counsellor")).toBeVisible();
  });
});
