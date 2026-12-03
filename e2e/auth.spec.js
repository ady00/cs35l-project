const { test, expect } = require('@playwright/test');

const authApiUrl = 'http://localhost:3001/api/auth/**';

async function mockAuthApi(page) {
  let authenticatedUser = null;
  const corsHeaders = {
    'Access-Control-Allow-Origin': 'http://localhost:5173',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  await page.route(authApiUrl, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());

    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    if (pathname === '/api/auth/me') {
      if (!authenticatedUser) {
        await route.fulfill({
          status: 401,
          headers: corsHeaders,
          body: 'Not logged in',
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify(authenticatedUser),
      });
      return;
    }

    if (request.method() === 'POST' && pathname === '/api/auth/signup') {
      const { username, pw } = request.postDataJSON();
      if (!username || !pw || pw.length < 8) {
        await route.fulfill({
          status: 400,
          headers: corsHeaders,
          body: 'Username required; password must be 8-72 characters',
        });
        return;
      }

      authenticatedUser = { id: 'test-user', username };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Created', username }),
      });
      return;
    }

    if (request.method() === 'POST' && pathname === '/api/auth/login') {
      const { username, pw } = request.postDataJSON();
      if (username !== 'existing-user' || pw !== 'ValidPass1') {
        await route.fulfill({
          status: 401,
          headers: corsHeaders,
          body: 'username/password does not match or DNE',
        });
        return;
      }

      authenticatedUser = { id: 'test-user', username };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Approved', username }),
      });
      return;
    }

    await route.fulfill({ status: 404, headers: corsHeaders });
  });
}

test('signup enforces the password length and uppercase requirements', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/');

  const signupForm = page.getByRole('form', { name: 'Signup' });
  const password = signupForm.getByLabel('Password:');
  const createAccount = signupForm.getByRole('button', { name: 'Create an Account' });

  await expect(createAccount).toBeDisabled();

  await password.fill('short');
  await expect(page.getByText('Not 8 characters long!')).toBeVisible();
  await expect(createAccount).toBeDisabled();

  await password.fill('lowercasepassword');
  await expect(page.getByText('Requires at least one uppercase character!')).toBeVisible();
  await expect(createAccount).toBeDisabled();

  await password.fill('CampusMap');
  await expect(createAccount).toBeEnabled();
});

test('successful signup opens the authenticated home page', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/');

  const username = `playwright-${Date.now()}`;
  const signupForm = page.getByRole('form', { name: 'Signup' });
  await signupForm.getByLabel('Username:').fill(username);
  await signupForm.getByLabel('Password:').fill('CampusMap');
  await signupForm.getByRole('button', { name: 'Create an Account' }).click();

  await expect(
    page.getByRole('heading', { name: 'Welcome to UCLAGuessr', exact: true }),
  ).toBeVisible();
  await expect(page.getByText(`Hi, ${username}!`, { exact: true })).toBeVisible();
});

test('successful login opens the authenticated home page', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/');

  const loginForm = page.getByRole('form', { name: 'Login' });
  await loginForm.getByLabel('Username:').fill('existing-user');
  await loginForm.getByLabel('Password:').fill('ValidPass1');
  await loginForm.getByRole('button', { name: 'Sign In' }).click();

  await expect(
    page.getByRole('heading', { name: 'Welcome to UCLAGuessr', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Hi, existing-user!', { exact: true })).toBeVisible();
});

for (const protectedPath of ['/home', '/leaderboard', '/profile']) {
  test(`blocks signed-out access to ${protectedPath}`, async ({ page }) => {
    await mockAuthApi(page);
    await page.goto(protectedPath);

    await expect(
      page.getByText('LOG IN or CREATE AN ACCOUNT to access this page.'),
    ).toBeVisible();
  });
}
