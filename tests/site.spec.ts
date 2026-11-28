import { expect, test } from "@playwright/test"

test("English docs root opens directly into task-oriented documentation", async ({ page }) => {
  await page.goto("./")

  await expect(page.locator("html")).toHaveAttribute("lang", "en-US")
  await expect(page.getByRole("heading", { name: "ReliaForge docs", level: 1 })).toBeVisible()
  await expect(page.getByRole("link", { name: "Connect infrastructure" }).first()).toBeVisible()
  await expect(page.getByRole("link", { name: "reliaforge.dev", exact: true })).toHaveAttribute("href", "https://reliaforge.dev/")
  await expect(page.getByRole("link", { name: "demo.reliaforge.dev", exact: true })).toHaveAttribute(
    "href",
    "https://demo.reliaforge.dev/",
  )
})

test("Chinese docs root exposes localized index and destinations", async ({ page }) => {
  await page.goto("./zh/")

  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN")
  await expect(page.getByRole("heading", { name: "ReliaForge 文档", level: 1 })).toBeVisible()
  await expect(page.getByRole("link", { name: "接入基础设施套件" }).first()).toBeVisible()
  await expect(page.getByRole("link", { name: "demo.reliaforge.dev", exact: true })).toHaveAttribute(
    "href",
    "https://demo.reliaforge.dev/?lang=zh",
  )
})

test("infrastructure guide navigates and reloads cleanly in both locales", async ({ page }) => {
  await page.goto("./guide/infrastructure-suite.html")
  await expect(page.getByRole("heading", { name: "Connect infrastructure", level: 1 })).toBeVisible()
  await page.reload()
  await expect(page.getByRole("heading", { name: "Connect infrastructure", level: 1 })).toBeVisible()

  await page.goto("./zh/guide/infrastructure-suite.html")
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN")
  await expect(page.getByRole("heading", { name: "接入基础设施套件", level: 1 })).toBeVisible()
  await page.reload()
  await expect(page.getByRole("heading", { name: "接入基础设施套件", level: 1 })).toBeVisible()
})

test("language menu preserves corresponding documentation route", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Desktop locale-menu contract")
  await page.goto("./guide/architecture.html")

  await page.locator(".VPNavBarTranslations").getByRole("button", { name: "Change language" }).click()
  const zhLink = page.locator(".VPNavBarTranslations").getByRole("link", { name: "简体中文" })
  await expect(zhLink).toHaveAttribute("href", "/zh/guide/architecture.html")
  await zhLink.click()

  await expect(page).toHaveURL(/\/zh\/guide\/architecture\.html$/)
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN")
  await expect(page.getByRole("heading", { name: "系统架构", level: 1 })).toBeVisible()
})

test("mobile navigation works without horizontal overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chromium", "Mobile-only contract")
  for (const route of ["./", "./zh/", "./guide/infrastructure-suite.html"]) {
    await page.goto(route)
    const sizes = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }))
    expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth)
  }
})
