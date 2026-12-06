import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./shared/auth/ProtectedRoute.jsx";
import { ROLES } from "./shared/auth/roles.js";
import AppShell from "./shared/layout/AppShell.jsx";
import Forbidden from "./shared/layout/Forbidden.jsx";
import NotFound from "./shared/layout/NotFound.jsx";
import SiteLayout from "./features/site/SiteLayout.jsx";
import HomePage from "./features/site/HomePage.jsx";
import BusinessPage from "./features/site/BusinessPage.jsx";
import SecurityPage from "./features/site/SecurityPage.jsx";
import { useAuth } from "./shared/auth/AuthContext.jsx";
import LoginPage from "./features/auth/LoginPage.jsx";
import RegisterPage from "./features/auth/RegisterPage.jsx";
import DashboardPage from "./features/dashboard/DashboardPage.jsx";
import BuyerAccountsPage from "./features/buyer/accounts/BuyerAccountsPage.jsx";
import AtmPage from "./features/buyer/atm/AtmPage.jsx";
import TransferPage from "./features/buyer/transfer/TransferPage.jsx";
import CheckoutPayPage from "./features/buyer/checkout-pay/CheckoutPayPage.jsx";
import BuyerTransactionsPage from "./features/buyer/transactions/BuyerTransactionsPage.jsx";
import TransactionDetailPage from "./features/buyer/transactions/TransactionDetailPage.jsx";
import AdminUsersPage from "./features/admin/users/AdminUsersPage.jsx";
import AdminAuditPage from "./features/admin/audit/AdminAuditPage.jsx";
import MerchantPage from "./features/seller/merchant/MerchantPage.jsx";
import CheckoutSessionsPage from "./features/seller/checkout-sessions/CheckoutSessionsPage.jsx";
import SettlementsPage from "./features/seller/settlements/SettlementsPage.jsx";
import OpsPage from "./features/admin/ops/OpsPage.jsx";
import AdminChannelsPage from "./features/admin/channels/AdminChannelsPage.jsx";
import AdminLedgerPage from "./features/admin/ledger/AdminLedgerPage.jsx";
import AdminAdjustmentsPage from "./features/admin/adjustments/AdminAdjustmentsPage.jsx";
import AdminAccountsPage from "./features/admin/accounts/AdminAccountsPage.jsx";
import RefundsPage from "./features/refunds/RefundsPage.jsx";

// signed-in people skip the sign-in and sign-up screens
function GuestOnly({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/business" element={<BusinessPage />} />
        <Route path="/security" element={<SecurityPage />} />
      </Route>

      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <RegisterPage />
          </GuestOnly>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="forbidden" element={<Forbidden />} />

        {/* Buyer routes */}
        <Route
          path="accounts"
          element={
            <ProtectedRoute roles={[ROLES.BUYER, ROLES.SELLER]}>
              <BuyerAccountsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="atm"
          element={
            <ProtectedRoute roles={[ROLES.BUYER]}>
              <AtmPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="transfer"
          element={
            <ProtectedRoute roles={[ROLES.BUYER]}>
              <TransferPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="pay/:token"
          element={
            <ProtectedRoute roles={[ROLES.BUYER]}>
              <CheckoutPayPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="transactions"
          element={
            <ProtectedRoute roles={[ROLES.BUYER, ROLES.ADMIN]}>
              <BuyerTransactionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="transactions/:ref"
          element={
            <ProtectedRoute roles={[ROLES.BUYER, ROLES.SELLER, ROLES.ADMIN]}>
              <TransactionDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Seller routes */}
        <Route
          path="merchant"
          element={
            <ProtectedRoute roles={[ROLES.SELLER]}>
              <MerchantPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="checkout-sessions"
          element={
            <ProtectedRoute roles={[ROLES.SELLER]}>
              <CheckoutSessionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="settlements"
          element={
            <ProtectedRoute roles={[ROLES.SELLER, ROLES.ADMIN]}>
              <SettlementsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="refunds"
          element={
            <ProtectedRoute roles={[ROLES.SELLER, ROLES.ADMIN]}>
              <RefundsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="admin/ops"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <OpsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/ledger"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminLedgerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/adjustments"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminAdjustmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/accounts"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminAccountsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/channels"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminChannelsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/audit"
          element={
            <ProtectedRoute roles={[ROLES.ADMIN]}>
              <AdminAuditPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
