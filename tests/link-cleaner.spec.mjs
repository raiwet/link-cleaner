// The Link Cleaner's tests
import { test, expect, toolTests } from '../.site/tests/kit/common.mjs';

toolTests({ name: 'Link Cleaner' });

test('takes the tracking out of a link and keeps the rest', async ({ page }) => {
	await page.goto('./');
	await page.fill('#original', 'https://example.com/page?utm_source=news&id=2&fbclid=abc');
	await expect(page.locator('#result')).toBeVisible();
	await expect(page.locator('#cleaned')).toHaveValue('https://example.com/page?id=2');
});
