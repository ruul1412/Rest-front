import DashboardPage from "../../admin/pages/DashboardPage";
import TablesPage from "../../tables/pages/TablesPage";
import CategoriesPage from "../../categories/pages/CategoriesPage";
import ProductsPage from "../../products/pages/ProductsPage";
import MenuPage from "../../menu/pages/MenuPage";
import OrdersPage from "../../orders/pages/OrdersPage";
import PaymentsPage from "../../payment/pages/Paymentspage";
import CompaniesPage from "../../companies/pages/CompaniesPage";
import SuperAdminDashboardPage from "../../superadmin/pages/DashboardPage";
import UsersPage from "../../users/pages/UsersPage";

export const PAGE_COMPONENTS = {
  branch_dashboard: DashboardPage,
  platform_dashboard: SuperAdminDashboardPage,
  tables: TablesPage,
  categories: CategoriesPage,
  products: ProductsPage,
  menu: MenuPage,
  orders: OrdersPage,
  payments: PaymentsPage,
  companies: CompaniesPage,
  users: UsersPage,
};

export const PAGE_COMPONENT_OPTIONS = [
  ["branch_dashboard", "Dashboard de sucursal"],
  ["platform_dashboard", "Dashboard de plataforma"],
  ["tables", "Mesas"],
  ["categories", "Categorías"],
  ["products", "Productos"],
  ["menu", "Menú"],
  ["orders", "Órdenes"],
  ["payments", "Pagos"],
  ["companies", "Empresas"],
  ["users", "Usuarios"],
];

export const PAGE_ICON_OPTIONS = [
  ["laptop", "Dashboard"],
  ["table", "Mesas"],
  ["newspaper", "Página"],
  ["user", "Usuarios"],
  ["book", "Menú"],
  ["cart", "Órdenes"],
  ["chart", "Reportes"],
  ["cash_register", "Pagos"],
  ["tags", "Categorías"],
  ["building", "Empresas"],
];
