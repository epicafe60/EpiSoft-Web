import { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { z } from 'zod';
import { hasAnyRole, MODULES, type RoleCode } from '@episoft/shared';
import { ApiError } from './lib/api';
import { meQuery } from './lib/auth';
import { BrandingEffects } from './lib/branding';
import { LoginPage } from './routes/login';
import { LegalMentionsPage, PrivacyPage } from './routes/legal';
import { ForgotPasswordPage, SetPasswordPage } from './routes/password';
import { AppShell } from './routes/shell';
import { HomePage } from './routes/home';
import { ModulePlaceholder } from './routes/module-placeholder';
import { AdminLayout } from './routes/admin/layout';
import { SettingsPage } from './routes/admin/settings';
import { UsersPage } from './routes/admin/users';
import { AuditPage } from './routes/admin/audit';
import { LoginsPage } from './routes/admin/logins';
import { DatabasePage } from './routes/admin/database';
import { MembershipTypesPage, TillAdminPage } from './routes/admin/till';
import { NotFound, RouteError } from './routes/errors';
import { MembersPage } from './routes/members/list';
import { EditMemberPage, NewMemberPage } from './routes/members/member-form';
import { HouseholdPage } from './routes/members/household';
import { ProductsPage } from './routes/catalog/list';
import { EditProductPage, NewProductPage } from './routes/catalog/product-form';
import { SuppliesLayout } from './routes/supplies/layout';
import { OrderPage, OrdersPage } from './routes/supplies/orders';
import { NewSupplierPage, SupplierPage, SuppliersPage } from './routes/supplies/suppliers';
import { CreditNotesPage } from './routes/supplies/credit-notes';
import { InvoicePage, InvoicesPage, NewInvoicePage } from './routes/supplies/invoices';
import { TraceabilityPage } from './routes/supplies/traceability';
import { RegisterPage } from './routes/admin/register';
import { StockPage } from './routes/supplies/stock';
import { InventoriesPage, InventoryPage } from './routes/supplies/inventories';
import { BulkPricesPage, LabelsPage, ShelvesPage } from './routes/catalog/tools';
import { AccountingLayout } from './routes/compta/layout';
import { EditEntryPage, EntriesPage, NewEntryPage } from './routes/compta/entries';
import { BankPage, StatementPage } from './routes/compta/bank';
import { PlanPage } from './routes/compta/plan';
import { BudgetPage } from './routes/compta/budget';
import { ProposalsPage } from './routes/compta/proposals';
import { ShopPage } from './routes/shop/shop';
import { PreordersPage } from './routes/shop/staff';
import { StatsPage } from './routes/stats/stats-page';
import { ImportsPage } from './routes/stats/imports-page';
import { IntegrityPage } from './routes/admin/integrity';
import { EmailTemplatesPage } from './routes/admin/email/email-templates-page';
import { PdfTemplatesPage } from './routes/admin/documents/pdf-templates-page';
import { FeedbackDetailPage, ManageFeedbackPage, MyFeedbackPage } from './routes/feedback/pages';
import {
  ActivityPage,
  BackupsPage,
  EmailsPage,
  ErrorsPage,
  MonitoringLayout,
  ReviewPage,
} from './routes/monitoring/pages';
import { MyHouseholdPage } from './routes/shop/household';
import { ReviewsModerationPage } from './routes/catalog/reviews';
import { ReportsPage } from './routes/compta/reports';
import { ClosingPage as YearClosingPage } from './routes/compta/closing';
import { ZClosingsPage } from './routes/compta/z-closings';
import { TillLayout } from './till/layout';
import { TillGate } from './till/gate';
import { SalePage } from './till/sale';
import { OperationsPage } from './till/operations';
import { ClosingPage } from './till/closing';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) =>
        !(err instanceof ApiError && err.status > 0 && err.status < 500) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

function RootLayout() {
  return (
    <>
      <BrandingEffects />
      <Outlet />
    </>
  );
}

const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RouteError,
});

// --- Public pages ------------------------------------------------------------

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/connexion',
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: async ({ context }) => {
    if (await context.queryClient.ensureQueryData(meQuery)) throw redirect({ to: '/' });
  },
  component: LoginPage,
});

const legalMentionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mentions-legales',
  component: LegalMentionsPage,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/confidentialite',
  component: PrivacyPage,
});

const forgotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mot-de-passe-oublie',
  component: ForgotPasswordPage,
});

const setPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mot-de-passe',
  validateSearch: z.object({ jeton: z.string().optional() }),
  component: SetPasswordPage,
});

// --- Authenticated application -----------------------------------------------

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  beforeLoad: async ({ context, location }) => {
    const me = await context.queryClient.ensureQueryData(meQuery);
    if (!me) throw redirect({ to: '/connexion', search: { redirect: location.href } });
    return { me };
  },
  component: AppShell,
});

const homeRoute = createRoute({ getParentRoute: () => appRoute, path: '/', component: HomePage });

/** Client-side guard: comfort only, the API checks every call (R-AUTH-06). */
function requireRoles(roles: readonly RoleCode[]) {
  return ({ context }: { context: { me: { roles: RoleCode[] } } }) => {
    if (!hasAnyRole(context.me.roles, roles)) throw redirect({ to: '/' });
  };
}

/** Modules built so far; the others show what is coming (spec §10). */
const BUILT = new Set([
  'admin',
  'membres',
  'catalogue',
  'caisse',
  'appros',
  'compta',
  'precommandes',
  'stats',
]);

const moduleRoutes = MODULES.filter((m) => !BUILT.has(m.key)).map((m) =>
  createRoute({
    getParentRoute: () => appRoute,
    path: m.path,
    beforeLoad: requireRoles(m.roles),
    component: () => <ModulePlaceholder moduleKey={m.key} />,
  }),
);

// --- Shop and pre-orders (§4.14): the shop is open to every signed-in member ---
const myHouseholdRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/mon-foyer',
  component: MyHouseholdPage,
});
const shopRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/boutique',
  component: ShopPage,
});
const preordersRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/precommandes',
  beforeLoad: requireRoles(['COMMANDES_EN_LIGNE', 'COMMANDES_GESTION']),
  component: PreordersPage,
});

const statsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/stats',
  beforeLoad: requireRoles(['STATS']),
  component: StatsPage,
});

const importsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/imports',
  beforeLoad: requireRoles(['PRODUITS', 'ADHERENTS']),
  component: ImportsPage,
});

// --- Members (§4.2, §4.3) ---
const adherents = requireRoles(['ADHERENTS']);
const membersRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/membres',
  beforeLoad: adherents,
  component: MembersPage,
});
const newMemberRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/membres/nouveau',
  beforeLoad: adherents,
  component: NewMemberPage,
});
const memberRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/membres/$id',
  beforeLoad: adherents,
  component: EditMemberPage,
});
const householdRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/foyers/$id',
  beforeLoad: adherents,
  component: HouseholdPage,
});

// --- Catalogue (§4.6) ---
const catalogReaders = requireRoles(['PRODUITS', 'APPROS']);
const productsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue',
  beforeLoad: catalogReaders,
  component: ProductsPage,
});
const newProductRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/nouveau',
  beforeLoad: requireRoles(['PRODUITS']),
  component: NewProductPage,
});
const productRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/$id',
  beforeLoad: catalogReaders,
  component: EditProductPage,
});

const productsLabelsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/etiquettes',
  beforeLoad: requireRoles(['PRODUITS']),
  component: LabelsPage,
});
const productsPricesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/prix',
  beforeLoad: requireRoles(['PRODUITS']),
  component: BulkPricesPage,
});
const productsShelvesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/rayons',
  beforeLoad: requireRoles(['PRODUITS']),
  component: ShelvesPage,
});

const productsReviewsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/catalogue/avis',
  beforeLoad: requireRoles(['PRODUITS']),
  component: ReviewsModerationPage,
});

// --- Supplies (§4.7–§4.10) ---
const suppliesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/appros',
  beforeLoad: requireRoles(['APPROS']),
  component: SuppliesLayout,
});
const suppliesIndexRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/appros/commandes' });
  },
});
const ordersRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/commandes',
  component: OrdersPage,
});
const orderRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/commandes/$id',
  component: OrderPage,
});
const suppliersRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/fournisseurs',
  component: SuppliersPage,
});
const newSupplierRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/fournisseurs/nouveau',
  component: NewSupplierPage,
});
const supplierRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/fournisseurs/$id',
  component: SupplierPage,
});
const invoicesRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/factures',
  component: InvoicesPage,
});
const newInvoiceRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/factures/nouvelle',
  component: NewInvoicePage,
});
const invoiceRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/factures/$id',
  component: InvoicePage,
});
const creditNotesRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/avoirs',
  component: CreditNotesPage,
});
const stockRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/stock',
  component: StockPage,
});
const traceabilityRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/tracabilite',
  component: TraceabilityPage,
});
const inventoriesRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/inventaires',
  component: InventoriesPage,
});
const inventoryRoute = createRoute({
  getParentRoute: () => suppliesRoute,
  path: '/inventaires/$id',
  component: InventoryPage,
});

// --- Accounting (§4.11) ---
const accountingRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/compta',
  beforeLoad: requireRoles(['COMPTA']),
  component: AccountingLayout,
});
const accountingIndexRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/compta/ecritures' });
  },
});
const entriesRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/ecritures',
  component: EntriesPage,
});
const newEntryRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/ecritures/nouvelle',
  component: NewEntryPage,
});
const entryRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/ecritures/$id',
  component: EditEntryPage,
});
const bankRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/banque',
  component: BankPage,
});
const statementRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/banque/$id',
  component: StatementPage,
});
const reportsRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/editions',
  component: ReportsPage,
});
const planRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/plan',
  component: PlanPage,
});
const proposalsRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/propositions',
  component: ProposalsPage,
});
const budgetRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/budget',
  component: BudgetPage,
});
const yearClosingRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/cloture',
  component: YearClosingPage,
});
const zClosingsRoute = createRoute({
  getParentRoute: () => accountingRoute,
  path: '/clotures-z',
  component: ZClosingsPage,
});

// --- Till (§4.4, §4.5, §5.3): full screen, usable offline ---
const tillRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/caisse',
  beforeLoad: async ({ context, location }) => {
    const me = await context.queryClient.ensureQueryData(meQuery);
    if (!me) throw redirect({ to: '/connexion', search: { redirect: location.href } });
    if (!hasAnyRole(me.roles, ['CAISSE'])) throw redirect({ to: '/' });
    return { me };
  },
  component: TillLayout,
});
const saleRoute = createRoute({
  getParentRoute: () => tillRoute,
  path: '/',
  component: () => (
    <TillGate>
      <SalePage />
    </TillGate>
  ),
});
const operationsRoute = createRoute({
  getParentRoute: () => tillRoute,
  path: '/operations',
  component: () => (
    <TillGate>
      <OperationsPage />
    </TillGate>
  ),
});
// The old address of « Tickets du jour » (bookmarks, the link of the refused tickets).
const ticketsRedirectRoute = createRoute({
  getParentRoute: () => tillRoute,
  path: '/tickets',
  beforeLoad: () => {
    throw redirect({ to: '/caisse/operations' });
  },
});
const closingRoute = createRoute({
  getParentRoute: () => tillRoute,
  path: '/cloture',
  component: () => (
    // The page stays mounted after closing to show the report.
    <TillGate needSession={false}>
      <ClosingPage />
    </TillGate>
  ),
});

const adminRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/admin',
  beforeLoad: requireRoles(['ADMIN']),
  component: AdminLayout,
});
const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/admin/parametres' });
  },
});
const adminSettingsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/parametres',
  component: SettingsPage,
});
const adminUsersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/utilisateurs',
  component: UsersPage,
});
const adminAuditRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/journal',
  component: AuditPage,
});
// The help (about 2 MB of articles) is its own file, loaded when it is opened. It stays in the
// precache of the service worker, so it still opens offline, the till included.
const helpRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/aide',
  component: lazyRouteComponent(() => import('./routes/help'), 'HelpPage'),
});
const helpArticleRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/aide/$slug',
  component: lazyRouteComponent(() => import('./routes/help'), 'HelpArticlePage'),
});

const feedbackRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/signalements',
  component: MyFeedbackPage,
});
const feedbackManageRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/signalements/gestion',
  beforeLoad: requireRoles(['ADMIN']),
  component: ManageFeedbackPage,
});
const feedbackDetailRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/signalements/$id',
  component: FeedbackDetailPage,
});

const monitoringRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/surveillance',
  beforeLoad: requireRoles(['ADMIN', 'COMPTA']),
  component: MonitoringLayout,
});
const monitoringIndexRoute = createRoute({
  getParentRoute: () => monitoringRoute,
  path: '/',
  component: ReviewPage,
});
const monitoringErrorsRoute = createRoute({
  getParentRoute: () => monitoringRoute,
  path: '/erreurs',
  component: ErrorsPage,
});
const monitoringEmailsRoute = createRoute({
  getParentRoute: () => monitoringRoute,
  path: '/courriels',
  component: EmailsPage,
});
const monitoringActivityRoute = createRoute({
  getParentRoute: () => monitoringRoute,
  path: '/activite',
  component: ActivityPage,
});
const monitoringBackupsRoute = createRoute({
  getParentRoute: () => monitoringRoute,
  path: '/sauvegardes',
  component: BackupsPage,
});

const adminIntegrityRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/controles',
  component: IntegrityPage,
});
const adminLoginsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/connexions',
  component: LoginsPage,
});

const adminDatabaseRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/base',
  component: DatabasePage,
});
const adminTypesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/adhesions',
  component: MembershipTypesPage,
});
const adminEmailsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/courriels',
  component: EmailTemplatesPage,
});
const adminDocumentsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/documents',
  component: PdfTemplatesPage,
});
const adminRegisterRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/registre',
  component: RegisterPage,
});
const adminTillRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/caisse',
  component: TillAdminPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  legalMentionsRoute,
  privacyRoute,
  forgotRoute,
  setPasswordRoute,
  tillRoute.addChildren([saleRoute, operationsRoute, ticketsRedirectRoute, closingRoute]),
  appRoute.addChildren([
    homeRoute,
    ...moduleRoutes,
    shopRoute,
    preordersRoute,
    statsRoute,
    importsRoute,
    myHouseholdRoute,
    membersRoute,
    newMemberRoute,
    memberRoute,
    householdRoute,
    productsRoute,
    newProductRoute,
    productRoute,
    productsLabelsRoute,
    productsPricesRoute,
    productsShelvesRoute,
    productsReviewsRoute,
    suppliesRoute.addChildren([
      suppliesIndexRoute,
      ordersRoute,
      orderRoute,
      suppliersRoute,
      newSupplierRoute,
      supplierRoute,
      invoicesRoute,
      creditNotesRoute,
      newInvoiceRoute,
      invoiceRoute,
      stockRoute,
      traceabilityRoute,
      inventoriesRoute,
      inventoryRoute,
    ]),
    accountingRoute.addChildren([
      accountingIndexRoute,
      entriesRoute,
      newEntryRoute,
      entryRoute,
      bankRoute,
      statementRoute,
      reportsRoute,
      budgetRoute,
      proposalsRoute,
      planRoute,
      yearClosingRoute,
      zClosingsRoute,
    ]),
    helpRoute,
    helpArticleRoute,
    feedbackRoute,
    feedbackManageRoute,
    feedbackDetailRoute,
    monitoringRoute.addChildren([
      monitoringIndexRoute,
      monitoringErrorsRoute,
      monitoringEmailsRoute,
      monitoringBackupsRoute,
      monitoringActivityRoute,
    ]),
    adminRoute.addChildren([
      adminIndexRoute,
      adminSettingsRoute,
      adminUsersRoute,
      adminAuditRoute,
      adminLoginsRoute,
      adminDatabaseRoute,
      adminIntegrityRoute,
      adminTypesRoute,
      adminTillRoute,
      adminRegisterRoute,
      adminEmailsRoute,
      adminDocumentsRoute,
    ]),
  ]),
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
