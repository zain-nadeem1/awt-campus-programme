import { test, expect } from "@playwright/test";
test("student signs in, reserves a seat, and sees the saved reservation after reload", async ({
  page,
}) => {
  await page.goto("/resources/welcome-to-cui");
  await page.getByRole("link", { name: /Reserve seats/ }).click();
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password", { exact: true }).fill("pass1234");
  await page.getByRole("button", { name: /^Sign in/ }).click();
  await expect(
    page.getByRole("combobox", { name: "Event", exact: true }),
  ).toHaveValue("welcome-to-cui");
  await page.getByRole("button", { name: /Reserve seats/ }).click();
  const reservation = page
    .getByRole("listitem")
    .filter({ hasText: "Welcome to CUI" })
    .first();
  await expect(reservation).toContainText("pending");
  await page.reload();
  await expect(reservation).toContainText("1 seat");
  await expect(reservation).toContainText("pending");
  await page.screenshot({ path: "evidence/dashboard.png", fullPage: true });
  await page.getByLabel("Number of seats").fill("1000");
  await page.getByRole("button", { name: /Reserve seats/ }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "No seats left" }),
  ).toHaveText("No seats left");
  await expect(page.getByText("saving", { exact: true })).toHaveCount(0);
});
