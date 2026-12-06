import { expect, test } from '@playwright/test';
import { login, USERS } from '../fixtures';
import { query } from '../helpers';

// The first reports of the shop (November 2026), replayed the way their authors met them.

const unique = () => `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

test('SIG-0009: a member who lives in a town that is not in the list', async ({ page }) => {
  const lastName = `Loin${unique()}`;
  const town = `Village ${unique()}`;
  const postcode = `44${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
  await login(page, USERS.admin);
  await page.goto('/membres/nouveau');
  await page.getByLabel('Nom', { exact: true }).fill(lastName);
  await page.getByLabel('Prénom', { exact: true }).fill('Camille');
  await page.getByLabel('Code postal').fill(postcode);
  await page.getByLabel('Commune', { exact: true }).selectOption({ label: 'Autre commune…' });
  // Enter adds the town: the sheet is not created yet.
  await page.getByLabel('Nom de la nouvelle commune').fill(town);
  await page.getByLabel('Nom de la nouvelle commune').press('Enter');
  await expect(page.getByLabel('Commune', { exact: true })).toContainText(`${town} (${postcode})`);
  await page.getByLabel(/pris connaissance de la politique/).check();
  await page.getByRole('button', { name: 'Créer le membre' }).click();
  await expect
    .poll(async () =>
      query<{ town: string }>(
        `select c.name as town from app.member m join app.commune c on c.id = m.commune_id where lower(m.last_name) = lower('${lastName}')`,
      ),
    )
    .toEqual([{ town }]);
});

test('SIG-0002 and SIG-0004: the shelf is typed, the VAT and the PA TTC fill themselves', async ({
  page,
}) => {
  const name = `Biscuits ${unique()}`;
  const code = String(900000 + Math.floor(Math.random() * 99999));
  await login(page, USERS.admin);
  await page.goto('/catalogue/nouveau');

  // The shelf: the first letters, without the accents.
  await query(
    `with u as (insert into app.universe (id, code, name) values (gen_random_uuid(), 'U8', 'Salé') on conflict (code) do update set name = excluded.name returning id)
     insert into app.category (id, universe_id, code, name) select gen_random_uuid(), u.id, n.code, n.name from u, (values ('R1', 'Épices ${code}'), ('R2', 'Pâtes ${code}')) as n(code, name)
     on conflict (universe_id, code) do update set name = excluded.name`,
  );
  await page.reload();
  await page.getByLabel('Nom', { exact: true }).fill(name);
  await page.getByLabel('Code', { exact: true }).fill(code);
  const shelfField = page.getByRole('combobox', { name: 'Rayon' });
  await shelfField.click();
  await shelfField.pressSequentially('epic');
  await expect(page.getByRole('option', { name: `Salé › Pâtes ${code}` })).toBeHidden();
  await page.getByRole('option', { name: `Salé › Épices ${code}` }).click();
  await expect(shelfField).toHaveValue(`Salé › Épices ${code}`);

  await page.getByLabel('Taux de TVA').selectOption('5.50');
  await page.getByLabel('PA HT (€)').fill('3,15');
  await expect(page.getByLabel('Montant de TVA (€)')).toHaveValue('0.1733');
  await expect(page.getByLabel('PA TTC (€)')).toHaveValue('3.3233');
  // Adjusted to the invoice: the PA TTC follows.
  await page.getByLabel('Montant de TVA (€)').fill('0,17');
  await expect(page.getByLabel('PA TTC (€)')).toHaveValue('3.32');
  await page.getByLabel('Prix de vente TTC (€)').fill('4,00');
  await page.getByRole('button', { name: 'Créer le produit' }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();
  const rows = await query<{ shelf: string; vat: string; incl: string }>(
    `select c.name as shelf, p.purchase_vat_amount::numeric(12,2)::text as vat, p.purchase_price_incl::numeric(12,2)::text as incl from app.product p join app.category c on c.id = p.category_id where p.code = '${code}'`,
  );
  expect(rows).toEqual([{ shelf: `Épices ${code}`, vat: '0.17', incl: '3.32' }]);
});

test('SIG-0012: the report window keeps what was typed when a click or a selection ends beside it', async ({
  page,
}) => {
  await login(page, USERS.admin);
  await page.goto('/membres');
  await page.getByRole('button', { name: 'Signaler un problème' }).first().click();
  const dialog = page.getByRole('dialog');
  const field = dialog.getByLabel('Ce qui se passe, et ce que vous attendiez');
  await field.fill('Un long texte que personne ne veut perdre.');

  // A selection that starts in the field and ends outside the window.
  const box = (await field.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 5 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();

  // A plain click beside the window.
  await page.mouse.click(3, 3);
  await expect(dialog).toBeVisible();
  await expect(field).toHaveValue('Un long texte que personne ne veut perdre.');

  // The close button and Escape still close it.
  await dialog.getByRole('button', { name: 'Fermer' }).click();
  await expect(dialog).toBeHidden();
});
