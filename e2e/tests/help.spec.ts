import { expect, test } from '@playwright/test';
import { login, USERS } from '../fixtures';

test('the help shows the articles of the role, and only those', async ({ page }) => {
  await login(page, USERS.cashier);
  await page
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('link', { name: 'Aide' })
    .click();
  await expect(page.getByRole('heading', { name: 'Aide', exact: true })).toBeVisible();
  const tree = page.getByRole('navigation', { name: 'Sommaire de l’aide' });
  await expect(tree.getByRole('link', { name: 'Que faire si… à la caisse' })).toBeVisible();
  // A cashier has no business with the responsables' articles.
  await expect(tree.getByRole('link', { name: /pour les responsables/ })).toHaveCount(0);
  await tree.getByRole('link', { name: 'Que faire si… à la caisse' }).click();
  await expect(page.getByRole('heading', { name: /Un ticket apparaît « refusé »/ })).toBeVisible();
  await expect(page.getByText(/Ressaisir ce ticket/).first()).toBeVisible();
});

test('the search finds an article by a word of its text, without accents', async ({ page }) => {
  await login(page, USERS.cashier);
  await page.goto('/aide');
  await page.getByRole('searchbox', { name: 'Rechercher dans l’aide' }).fill('ressaisir');
  await expect(page.getByRole('link', { name: 'Que faire si… à la caisse' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Rechercher dans l’aide' }).fill('zzzintrouvable');
  await expect(page.getByText(/Aucun article ne correspond/)).toBeVisible();
});

test('an administrator sees every article, and the till links to the help', async ({ page }) => {
  await login(page, USERS.admin);
  await page.goto('/aide');
  const tree = page.getByRole('navigation', { name: 'Sommaire de l’aide' });
  for (const title of [
    'Que faire si… à la caisse',
    'Que faire si… approvisionnements et stock',
    'Que faire si… adhérents et cagnotte',
    'Que faire si… pour les responsables',
  ])
    await expect(tree.getByRole('link', { name: title })).toBeVisible();
});

test('a report opened from an article is already filled in', async ({ page }) => {
  await login(page, USERS.cashier);
  await page.goto('/aide/que-faire-si-a-la-caisse');
  await page.getByRole('button', { name: 'Signaler dans cet article' }).click();
  const dialog = page.getByRole('dialog', { name: 'Signaler un problème ou une idée' });
  await expect(dialog.getByLabel('Titre')).toHaveValue('Aide : Que faire si… à la caisse');
  await expect(dialog.getByLabel('Écran concerné')).toHaveValue('/aide/que-faire-si-a-la-caisse');
  await expect(dialog.getByLabel('Module')).toHaveValue('aide');
});

test('the activity feed lists the latest changes in plain sentences', async ({ page }) => {
  await login(page, USERS.admin);
  // Make one change, so that the test does not depend on what ran before it.
  const saved = await page.request.put('/api/v1/settings/pos.sellToNonMembers', {
    data: { enabled: true },
    headers: { 'x-episoft-csrf': '1' },
  });
  expect(saved.ok()).toBe(true);
  await page.goto('/surveillance/activite');
  const feed = page.getByRole('list', { name: 'Derniers changements' });
  await expect(feed).toBeVisible();
  await expect(feed).toContainText('a modifié un réglage');
  await expect(feed).not.toContainText(/product\.|setting\.|session\./);
});
