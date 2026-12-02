const { test, expect } = require('@playwright/test');

const apiOrigin = 'http://localhost:3001';

async function mockPracticeApi(page) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': 'http://localhost:5173',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  await page.route('https://maps.googleapis.com/**', (route) => route.abort());
  await page.route(`${apiOrigin}/api/**`, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());

    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    if (request.method() === 'GET' && pathname === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ id: 'test-user', username: 'practice-player' }),
      });
      return;
    }

    if (request.method() === 'POST' && pathname === '/api/games') {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ gameId: 'practice-game', panoId: 'test-pano' }),
      });
      return;
    }

    await route.fulfill({ status: 404, headers: corsHeaders });
  });
}

test('starts a practice game', async ({ page }) => {
  await mockPracticeApi(page);
  await page.goto('/home', { waitUntil: 'domcontentloaded' });

  await expect(
    page.getByRole('heading', { name: 'Welcome to UCLAGuessr practice-player!' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Practice' }).click();

  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Click the map to place your guess' }),
  ).toBeVisible();
});
