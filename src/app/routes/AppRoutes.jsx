
import { Routes, Route, Navigate } from "react-router-dom";

import PrivateRoute from "../../shared/components/PrivateRoute";
import DashboardLayout from "../../shared/components/layout/DashboardLayout";
import AuthLayout from "../../shared/components/layout/AuthLayout";
import { ROLES } from "../../shared/config/appSettings";

import { useAuth } from "../../modules/auth/hook/useAuth";

import LoginPage from "../../modules/auth/pages/LoginPage";
import SelectBranchPage from "../../modules/auth/pages/SelectBranchPage";
import NotAuthorized from "../../modules/auth/pages/NotAuthorized";
import PagesPage from "../../modules/pages/pages/PagesPage";
import RolePagesPage from "../../modules/pages/pages/RolePagesPage";
import { PAGE_COMPONENTS } from "../../modules/pages/config/pageComponents";

import DashboardPage from "../../modules/admin/pages/DashboardPage";
import TablesPage from "../../modules/tables/pages/TablesPage";
import CategoriesPage from "../../modules/categories/pages/CategoriesPage";
import ProductsPage from "../../modules/products/pages/ProductsPage";
import MenuPage from "../../modules/menu/pages/MenuPage";
import OrdersPage from "../../modules/orders/pages/OrdersPage";
import PaymentsPage from "../../modules/payment/pages/Paymentspage";
import CompaniesPage from "../../modules/companies/pages/CompaniesPage";
import SuperAdminDashboardPage from "../../modules/superadmin/pages/DashboardPage";
import BranchesPage from "../../modules/branches/pages/BranchesPage";
import UsersPage from "../../modules/users/pages/UsersPage";

const BRANCH_ROLES = Object.values(ROLES);
const SUPER_ADMIN = "super_admin";

// Redirige según el usuario autenticado
function DefaultRedirect() {
  const { user, loading, accessiblePages, pagesError } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (pagesError) {
    if (user.scope === "platform" && user.role_code === SUPER_ADMIN) {
      return <Navigate to="/platform/dashboard" replace />;
    }

    if (user.scope === "branch") {
      return <Navigate to="/dashboard" replace />;
    }
  }

  const pages = accessiblePages.filter(
    (page) => page.scope === user.scope && page.is_active !== false
  );
  const preferredPath =
    user.scope === "platform" ? "/platform/dashboard" : "/dashboard";
  const firstPath =
    pages.find((page) => page.path === preferredPath)?.path ??
    pages[0]?.path;

  if (firstPath) {
    return <Navigate to={firstPath} replace />;
  }

  return <Navigate to="/not-authorized" replace />;
}

function PagesCrudRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  const canManagePages =
    user?.scope === "platform" && user?.role_code === SUPER_ADMIN;

  return canManagePages
    ? children
    : <Navigate to="/not-authorized" replace />;
}

function RolePagesAdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  const canAssignRolePages =
    (user?.scope === "branch" && user?.role_code === ROLES.ADMIN) ||
    (user?.scope === "platform" && user?.role_code === SUPER_ADMIN);

  return canAssignRolePages
    ? children
    : <Navigate to="/not-authorized" replace />;
}

export default function AppRoutes() {
  const { accessiblePages, pagesError } = useAuth();
  const dynamicPages = pagesError
    ? []
    : accessiblePages.filter(
        (page) =>
          PAGE_COMPONENTS[page.component_key] &&
          typeof page.path === "string" &&
          page.path.startsWith("/") &&
          ["platform", "branch"].includes(page.scope) &&
          page.is_active !== false &&
          !["/admin/pages", "/admin/role-pages"].includes(page.path)
      );

  return (
    <Routes>
      {/* AUTENTICACIÓN */}
      <Route element={<AuthLayout />}>
        <Route path="/auth/login" element={<LoginPage />} />
      </Route>

      <Route
        path="/select-branch"
        element={<SelectBranchPage />}
      />

      <Route
        path="/not-authorized"
        element={<NotAuthorized />}
      />

      {/* REDIRECCIÓN INICIAL */}
      <Route path="/" element={<DefaultRedirect />} />

      {/* RUTAS DE NEGOCIO RESUELTAS DESDE LAS PÁGINAS ASIGNADAS AL ROL */}
      <Route
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        {dynamicPages.map((page) => {
          const PageComponent = PAGE_COMPONENTS[page.component_key];

          return (
            <Route
              key={`${page.id}-${page.path}`}
              path={page.path}
              element={
                <PrivateRoute scope={page.scope} pagePath={page.path}>
                  <PageComponent />
                </PrivateRoute>
              }
            />
          );
        })}
      </Route>

      {/* PANEL SUPER ADMIN */}
      <Route
        element={
          <PrivateRoute
            scope="platform"
            roles={[SUPER_ADMIN]}
          >
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route
          path="/platform/dashboard"
          element={
            <PrivateRoute pagePath="/platform/dashboard">
              <SuperAdminDashboardPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/platform/companies"
          element={
            <PrivateRoute pagePath="/platform/companies">
              <CompaniesPage />
            </PrivateRoute>
          }
        />

        {/* Sucursales de una empresa */}
        <Route
          path="/platform/companies/:companyId/branches"
          element={
            <PrivateRoute pagePermissionPath="/platform/companies">
              <BranchesPage />
            </PrivateRoute>
          }
        />

        {/* Compatibilidad con ruta anterior */}
        <Route
          path="/platform/branches"
          element={
            <Navigate to="/platform/companies" replace />
          }
        />

        {/* Usuarios de plataforma */}
        <Route
          path="/platform/users"
          element={
            <PrivateRoute pagePath="/platform/users">
              <UsersPage />
            </PrivateRoute>
          }
        />
      </Route>

      {/* PANEL DE SUCURSAL */}
      <Route
        element={
          <PrivateRoute scope="branch">
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <PrivateRoute
              roles={BRANCH_ROLES}
              pagePath="/dashboard"
            >
              <DashboardPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/tables"
          element={
            <PrivateRoute
              roles={[ROLES.ADMIN, ROLES.MESERO, ROLES.CAJERO]}
              pagePath="/tables"
            >
              <TablesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/categories"
          element={
            <PrivateRoute roles={[ROLES.ADMIN]} pagePath="/categories">
              <CategoriesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/products"
          element={
            <PrivateRoute roles={[ROLES.ADMIN]} pagePath="/products">
              <ProductsPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/menu"
          element={
            <PrivateRoute
              roles={[ROLES.ADMIN, ROLES.COCINA]}
              pagePath="/menu"
            >
              <MenuPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <PrivateRoute roles={BRANCH_ROLES} pagePath="/orders">
              <OrdersPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/payments"
          element={
            <PrivateRoute
              roles={[ROLES.ADMIN, ROLES.CAJERO]}
              pagePath="/payments"
            >
              <PaymentsPage />
            </PrivateRoute>
          }
        />

        {/* Usuarios de la sucursal */}
        <Route
          path="/users"
          element={
            <PrivateRoute roles={[ROLES.ADMIN]} pagePath="/users">
              <UsersPage />
            </PrivateRoute>
          }
        />
      </Route>

      <Route
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route
          path="/admin/pages"
          element={
            <PagesCrudRoute>
              <PagesPage />
            </PagesCrudRoute>
          }
        />
        <Route
          path="/admin/role-pages"
          element={
            <RolePagesAdminRoute>
              <RolePagesPage />
            </RolePagesAdminRoute>
          }
        />
      </Route>

      {/* RUTA DESCONOCIDA */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
