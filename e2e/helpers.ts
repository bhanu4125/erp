import { expect, type Page } from "@playwright/test";

export const DEMO_ROLL = "23BQ1A05M7";
export const DEMO_PASSWORD = "vvit1234";

/** Logs in with the seeded demo student and asserts the success toast + dashboard. */
export async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel(/Roll Number/i).fill(DEMO_ROLL);
  await page.getByLabel(/Password/i).fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: /^Login$/i }).click();
  await expect(page).toHaveURL(/loggedIn=true|\/dashboard/);
  await expect(page.getByText(/You Are Just Logged In!/i)).toBeVisible();
}
