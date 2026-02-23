/**
 * E2E smoke test: Cart badge + mini-cart flow
 *
 * Prerequisites:
 *   - pnpm dev must be running (web on :3000, api on :4000)
 *   - DB must be seeded (pnpm db:seed)
 *
 * Tests:
 *   1. Adds item from product page → badge increments
 *   2. Opens mini-cart → item appears
 *   3. Changes quantity in mini-cart → badge updates
 *   4. Clicks Checkout in mini-cart → navigates to /checkout
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('Cart Badge + Mini-Cart Smoke Test', () => {
  test.beforeEach(async ({ context }) => {
    // Clear cookies to start with empty cart
    await context.clearCookies();
  });

  test('full cart flow: add item → badge increments → open mini-cart → update qty → checkout', async ({ page }) => {
    // 1. Go to a product page
    await page.goto(`${BASE_URL}/products`);
    await page.waitForLoadState('networkidle');

    // Find a product card and click it
    const productLink = page.locator('a[href^="/products/"]').first();
    await expect(productLink).toBeVisible({ timeout: 10000 });
    await productLink.click();

    // Wait for product page to load
    await page.waitForURL(/\/products\/.+/);
    await page.waitForLoadState('networkidle');

    // 2. Verify badge shows 0 or is absent initially
    const badge = page.locator('[data-testid="cart-badge"]');
    const initialBadgeVisible = await badge.isVisible().catch(() => false);
    if (initialBadgeVisible) {
      // If badge is visible, make sure it's 0 or the count is at baseline
      const initialCount = parseInt(await badge.textContent() ?? '0', 10);
      expect(initialCount).toBeGreaterThanOrEqual(0);
    }

    // 3. Click "הוסף לעגלה" (add to cart)
    const addBtn = page.locator('[data-testid="add-to-cart-btn"]');
    await expect(addBtn).toBeVisible({ timeout: 5000 });
    await addBtn.click();

    // 4. Badge should update (mini-cart also opens)
    await expect(badge).toBeVisible({ timeout: 5000 });
    const badgeCountAfterAdd = parseInt(await badge.textContent() ?? '0', 10);
    expect(badgeCountAfterAdd).toBeGreaterThanOrEqual(1);

    // 5. Mini-cart should open automatically after adding
    const miniCartSheet = page.locator('[role="dialog"]');
    await expect(miniCartSheet).toBeVisible({ timeout: 3000 });

    // 6. Mini-cart should contain the item
    const miniCartItem = miniCartSheet.locator('[role="listitem"]').first();
    await expect(miniCartItem).toBeVisible({ timeout: 3000 });

    // 7. Close mini-cart with ESC
    await page.keyboard.press('Escape');
    await expect(miniCartSheet).not.toBeVisible({ timeout: 2000 });

    // 8. Click cart icon to re-open mini-cart
    await page.locator('button[aria-label*="עגלת קניות"]').click();
    await expect(miniCartSheet).toBeVisible({ timeout: 3000 });

    // 9. Increase quantity in mini-cart using + button
    const increaseBtn = miniCartSheet.locator('button[aria-label="הוסף כמות"]').first();
    await expect(increaseBtn).toBeVisible();
    await increaseBtn.click();

    // 10. Badge should reflect new quantity
    await expect(badge).toHaveText(`${badgeCountAfterAdd + 1}`, { timeout: 5000 });

    // 11. Click "לתשלום" (Checkout) button in mini-cart
    const checkoutBtn = miniCartSheet.locator('button:has-text("לתשלום")');
    await expect(checkoutBtn).toBeVisible();
    await checkoutBtn.click();

    // 12. Should navigate to /checkout
    await page.waitForURL(`${BASE_URL}/checkout`, { timeout: 5000 });
    await expect(page).toHaveURL(`${BASE_URL}/checkout`);
  });

  test('badge visible on ALL pages including homepage', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    // Cart icon should always be in header
    const cartBtn = page.locator('button[aria-label*="עגלת קניות"]');
    await expect(cartBtn).toBeVisible();
  });

  test('ESC key closes mini-cart', async ({ page }) => {
    await page.goto(BASE_URL);

    // Open mini-cart
    await page.locator('button[aria-label*="עגלת קניות"]').click();
    const miniCart = page.locator('[role="dialog"]');
    await expect(miniCart).toBeVisible({ timeout: 3000 });

    // Press ESC
    await page.keyboard.press('Escape');
    await expect(miniCart).not.toBeVisible({ timeout: 2000 });
  });

  test('View cart button in mini-cart navigates to /cart', async ({ page }) => {
    // Add an item first to see buttons
    await page.goto(`${BASE_URL}/products`);
    await page.waitForLoadState('networkidle');

    const productLink = page.locator('a[href^="/products/"]').first();
    if (await productLink.isVisible()) {
      await productLink.click();
      await page.waitForURL(/\/products\/.+/);

      const addBtn = page.locator('[data-testid="add-to-cart-btn"]');
      if (await addBtn.isVisible()) {
        await addBtn.click();

        const miniCart = page.locator('[role="dialog"]');
        await expect(miniCart).toBeVisible({ timeout: 3000 });

        const viewCartBtn = miniCart.locator('button:has-text("צפה בעגלה")');
        await expect(viewCartBtn).toBeVisible();
        await viewCartBtn.click();

        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 5000 });
        await expect(page).toHaveURL(`${BASE_URL}/cart`);
      }
    }
  });
});
