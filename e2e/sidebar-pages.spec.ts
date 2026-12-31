import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("sidebar pages", () => {
  test("online test submission scores instantly", async ({ page }) => {
    await login(page);
    await page.goto("/test");
    await expect(page.getByText("Online Tests")).toBeVisible();
    await page.getByRole("link", { name: /Start Test/i }).first().click();
    await expect(page.getByRole("timer")).toBeVisible();
    await page.getByLabel(/Linear Regression/i).check();
    await page.getByRole("button", { name: /Submit Test/i }).click();
    await expect(page.getByRole("dialog", { name: /Test Result/i })).toBeVisible();
  });

  test("class routine renders weekly grid and compact toggle", async ({ page }) => {
    await login(page);
    await page.goto("/class-routine");
    await expect(page.getByRole("heading", { name: "Class Routine" })).toBeVisible();
    expect(await page.getByText("Machine Learning").count()).toBeGreaterThan(0);
    await page.getByRole("button", { name: /Compact view/i }).click();
    await expect(page.getByRole("button", { name: /Comfortable view/i })).toBeVisible();
  });

  test("exam results tabs and GPA simulator", async ({ page }) => {
    await login(page);
    await page.goto("/exams/results");
    await expect(page.getByText("Overall CGPA", { exact: true })).toBeVisible();
    await page.getByRole("tab", { name: "1-1" }).click();
    await expect(page.getByText("Mathematics-I").first()).toBeVisible();
    await expect(page.getByText("Target CGPA / SGPA Simulator")).toBeVisible();
    await page.getByLabel(/Expected grade for Machine Learning/i).selectOption("O");
    await expect(page.getByText("Predicted SGPA (4-1)")).toBeVisible();
    await expect(page.getByText("Predicted CGPA")).toBeVisible();
  });

  test("achievements add flow", async ({ page }) => {
    await login(page);
    await page.goto("/achievements");
    await page.getByRole("button", { name: /Add Achievement/i }).first().click();
    const dialog = page.getByRole("dialog", { name: /Add Achievement/i });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Title/i).fill("E2E Hackathon Win");
    await dialog.getByLabel(/Date/i).fill("2026-09-01");
    await dialog.getByRole("button", { name: /Add Achievement/i }).click();
    await expect(page.getByText(/Achievement added/i)).toBeVisible();
  });

  test("internships add flow", async ({ page }) => {
    await login(page);
    await page.goto("/internships");
    await page.getByRole("button", { name: /Add Internship/i }).first().click();
    const dialog = page.getByRole("dialog", { name: /Add Internship/i });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Company/i).fill("E2E Corp");
    await dialog.getByLabel(/Role/i).fill("QA Intern");
    await dialog.getByRole("button", { name: /Add Internship/i }).click();
    await expect(page.getByText(/Internship added/i)).toBeVisible();
    await expect(page.getByText("E2E Corp")).toBeVisible();
  });
});
