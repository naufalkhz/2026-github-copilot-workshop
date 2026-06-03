// @ts-check
const { test, expect } = require('@playwright/test');

function parseNumber(text) {
  return Number(String(text || '').replace(/[^0-9.-]/g, ''));
}

test.describe('PO Module', () => {
  test('happy path: create draft PO, verify on list and detail', async ({ page }) => {
    await page.goto('/purchase-orders/new');

    await expect(page.getByRole('heading', { name: 'Create Purchase Order' })).toBeVisible();

    // Fill header form (labels are visual text, so target the input in PO Header card)
    const poHeaderCard = page.locator('.card-panel').filter({ has: page.getByText('PO Header') });
    await poHeaderCard.locator('input').first().fill('E2E Vendor Alpha');

    // Work inside Approved PR Lines table
    const approvedTable = page.locator('.card-panel').filter({ has: page.getByText('Approved PR Lines') }).locator('table');
    const firstRow = approvedTable.locator('tbody tr').first();

    // Select first open PR line
    await firstRow.locator('input[type="checkbox"]').check();

    // Fill required line fields (stable by column position in this table)
    await firstRow.locator('td').nth(9).locator('input').fill('1'); // Order QTY
    await firstRow.locator('td').nth(10).locator('input').fill('Main Warehouse Jakarta'); // Delivery Address
    await firstRow.locator('td').nth(12).locator('input').fill('10000'); // Unit Price

    await page.getByRole('button', { name: 'Save As Draft' }).click();

    const successAlert = page.locator('.success');
    await expect(successAlert).toBeVisible();
    await expect(successAlert).toContainText('saved as draft');

    const successText = (await successAlert.textContent()) || '';
    const poMatch = successText.match(/PO-\d{4}-\d{4}/);
    expect(poMatch).not.toBeNull();
    const poNumber = poMatch[0];

    // Validate list page shows created PO
    await page.goto('/purchase-orders');
    await expect(page.getByRole('heading', { name: 'Purchase Orders' })).toBeVisible();

    const createdPoLink = page.locator('tbody tr a', { hasText: poNumber });
    await expect(createdPoLink).toBeVisible();
    await createdPoLink.click();

    // Validate detail page content
    await expect(page.getByRole('heading', { name: 'Detail Purchase Order' })).toBeVisible();
    await expect(page.locator('.form-group').filter({ hasText: 'PO Number' }).locator('input')).toHaveValue(poNumber);
    await expect(page.locator('.form-group').filter({ hasText: 'Vendor Name' }).locator('input')).toHaveValue('E2E Vendor Alpha');
    await expect(page.locator('.status-badge')).toHaveText('DRAFT');
  });

  test('negative path: over-allocation shows clear validation error and blocks save', async ({ page }) => {
    await page.goto('/purchase-orders/new');

    await expect(page.getByRole('heading', { name: 'Create Purchase Order' })).toBeVisible();
    const poHeaderCard = page.locator('.card-panel').filter({ has: page.getByText('PO Header') });
    await poHeaderCard.locator('input').first().fill('E2E Vendor Over Allocation');

    const approvedTable = page.locator('.card-panel').filter({ has: page.getByText('Approved PR Lines') }).locator('table');
    const firstRow = approvedTable.locator('tbody tr').first();

    await firstRow.locator('input[type="checkbox"]').check();

    const remainingQtyText = await firstRow.locator('td').nth(8).textContent();
    const remainingQty = parseNumber(remainingQtyText);
    expect(remainingQty).toBeGreaterThan(0);

    await firstRow.locator('td').nth(9).locator('input').fill(String(remainingQty + 1));
    await page.getByRole('button', { name: 'Save As Draft' }).click();

    const errorAlert = page.locator('.error');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText(/exceeds remaining quantity|cannot exceed remaining quantity/i);

    await expect(page.locator('.success')).toHaveCount(0);
  });
});
