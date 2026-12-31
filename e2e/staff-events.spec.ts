import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, user: "student1" | "staff1") {
  await page.goto("/login");
  await page.getByRole("button", { name: user, exact: true }).click();
  await page.getByRole("button", { name: /^Sign in/ }).click();
}

test("staff manages the public catalogue while students can only reserve", async ({
  page,
  browser,
  baseURL,
}) => {
  const name = "Campus Studio " + Date.now();
  expect((await page.request.get("/api/staff/events")).status()).toBe(401);
  await signIn(page, "staff1");
  await page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Manage events" }).click();
  await page.getByRole("button", { name: "Create event" }).click();
  const editor = page.locator("#event-editor");
  await editor.getByRole("button", { name: "Publish event" }).click();
  await expect(editor.getByText("Enter an event name.")).toBeVisible();
  await editor.getByLabel("Event name").fill(name);
  await editor.getByLabel("Venue").fill("Print Room");
  await editor.getByLabel(/Starts at/).fill("2030-06-18T10:00");
  await editor.getByLabel("Total seats").fill("2");
  await editor
    .getByRole("radio", { name: "Listening room", exact: true })
    .check();
  await editor.getByRole("button", { name: "Publish event" }).click();
  const row = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name, exact: true }) });
  await row.getByRole("button", { name: "Edit" }).click();
  await expect(
    editor.getByRole("radio", { name: "Listening room", exact: true }),
  ).toBeChecked();
  await editor.getByLabel("Venue").fill("Design Studio");
  await editor.getByRole("button", { name: "Save changes" }).click();
  await expect(row).toContainText("Design Studio");
  await page.reload();
  await expect(row.locator("img")).toHaveAttribute(
    "src",
    "/programme/listening.webp",
  );
  const href = (await row.getByRole("link").getAttribute("href"))!;
  const id = href.split("/").pop();
  const student = await browser.newPage({ baseURL });
  await student.goto("/resources?q=" + encodeURIComponent(name));
  await student.getByRole("link").filter({ hasText: name }).click();
  await expect(
    student.getByText("Design Studio", { exact: true }),
  ).toBeVisible();
  await signIn(student, "student1");
  await expect(
    student.getByRole("heading", { name: "My reservations" }),
  ).toBeVisible();
  expect(
    (await student.request.delete("/api/staff/events/" + id)).status(),
  ).toBe(403);
  await student
    .getByRole("combobox", { name: "Event", exact: true })
    .selectOption({ label: name });
  await student.getByRole("button", { name: /Reserve seats/ }).click();
  await expect(
    student.getByRole("listitem").filter({ hasText: name }),
  ).toContainText("pending");

  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete event", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "active reservations" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep event" }).click();
  await page.getByRole("link", { name: "← Reservation desk" }).click();
  await page
    .getByRole("row")
    .filter({ hasText: name })
    .getByRole("button", { name: "Mark cancelled" })
    .click();
  await expect(page.getByRole("row").filter({ hasText: name })).toContainText(
    "cancelled",
  );
  await page.getByRole("button", { name: /^cancelled/ }).click();
  await expect(page.getByRole("row").filter({hasText:name})).toBeVisible();
  await page.getByRole("button", { name: /^pending/ }).click();
  await expect(page.getByRole("row").filter({hasText:name})).toHaveCount(0);
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button", { name: /^cancelled/ }).click();
  await expect(page.getByRole("row").filter({hasText:name})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await student.reload();
  await student.getByRole("button",{name:/^History/}).click();
  await expect(student.getByRole("listitem").filter({hasText:name})).toContainText("cancelled");
  await page.setViewportSize({width:1280,height:900});
  await page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name: "Manage events" }).click();
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete event", exact: true }).click();
  await expect(row).toHaveCount(0);
  expect((await student.request.get(href)).status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Manage events" }),
  ).toBeVisible();
  await page.screenshot({
    path: "evidence/event-management.png",
    fullPage: true,
  });
  await student.close();
});
