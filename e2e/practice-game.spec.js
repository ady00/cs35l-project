const { test, expect } = require('@playwright/test');

async function mockPracticeApi(page) {
  let submittedGuess;
  const corsHeaders = {
    'Access-Control-Allow-Origin': 'http://localhost:5173',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  await page.route('**/api/auth/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 'test-user', username: 'practice-player' }),
      });
      return;
    }

    await route.fulfill({ status: 404 });
  });

  await page.route('**/api/games**', async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());

    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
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

    if (
      request.method() === 'POST' &&
      pathname === '/api/games/practice-game/guess'
    ) {
      submittedGuess = request.postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({
          score: 4123,
          distanceKm: 0.042,
          actual: { lat: 34.0708, lng: -118.4465 },
        }),
      });
      return;
    }

    await route.fulfill({ status: 404, headers: corsHeaders });
  });

  return () => submittedGuess;
}

test('completes a practice game and displays its score and distance', async ({ page }) => {
  const getSubmittedGuess = await mockPracticeApi(page);
  const mapsApiResponse = page.waitForResponse(
    response =>
      response.url().startsWith('https://maps.googleapis.com/maps/api/js') &&
      response.ok(),
  );
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await mapsApiResponse;

  await expect(
    page.getByRole('heading', { name: 'Welcome to UCLAGuessr', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Hi, practice-player!', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Practice' }).click();

  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Click the map to place your guess' }),
  ).toBeVisible();

  await page.getByRole('group', { name: 'Guess map' }).click({
    position: { x: 250, y: 150 },
  });

  const submitGuess = page.getByRole('button', { name: 'Guess', exact: true });
  await expect(submitGuess).toBeEnabled();
  await expect(page.getByText('Your guess', { exact: true })).toBeVisible();
  await expect(page.getByText('Actual location', { exact: true })).toHaveCount(0);
  await submitGuess.click();

  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible();
  await expect(page.getByText('42 m away: 4123 points', { exact: true })).toBeVisible();
  await expect(page.getByText('Your guess', { exact: true })).toBeVisible();
  await expect(page.getByText('Actual location', { exact: true })).toBeVisible();
  expect(getSubmittedGuess()).toEqual({
    lat: expect.any(Number),
    lng: expect.any(Number),
  });
});
