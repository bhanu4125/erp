import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("auth and profile", () => {
  test("login shows green success toast and lands on dashboard", async ({ page }) => {
    await login(page);
    await expect(page.getByText("Success")).toBeVisible();
    await expect(page.getByRole("heading", { name: /TUMMA BHANU VENKATA PAVAN REDDY/i }).first()).toBeVisible();
  });

  test("profile renders academic details and stepper", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/profile");
    await expect(page.getByRole("heading", { name: "Academic Details" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "College Information" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "School Information" })).toBeVisible();
  });

  test("edit academic details saves through the modal", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("button", { name: /^Edit$/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Edit Academic/i })).toBeVisible();
    await page.getByLabel(/Academic Year/i).fill("2026-27");
    await page.getByRole("button", { name: /Save Changes/i }).click();
    await expect(page.getByText(/Profile updated successfully/i)).toBeVisible();
  });

  test("add college information via stepper", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard/profile");
    await page.getByRole("heading", { name: "College Information" }).locator("..").getByRole("button", { name: /^Add$/i }).click();
    await expect(page.getByRole("dialog", { name: /Add College Information/i })).toBeVisible();
    await page.getByLabel(/College \/ Intermediate \/ Diploma/i).fill("VVIT");
    await page.getByLabel(/Board \/ University/i).fill("JNTUK");
    await page.getByLabel(/Marks \/ CGPA/i).fill("8.7 CGPA");
    await page.getByRole("button", { name: /^Save$/i }).click();
    await expect(page.getByText(/College Information saved successfully/i)).toBeVisible();
    await expect(page.getByText("8.7 CGPA")).toBeVisible();
  });
});
