
import { useEffect, useState } from "react";

import { useAuth } from "./features/auth/hooks/useAuth.js";

import LandingPage from "./features/landing/pages/LandingPage.jsx";
import DashboardPage from "./features/dashboard/pages/DashboardPage.jsx";
import TransactionsPage from "./features/transactions/pages/TransactionsPage.jsx";
import ManagementPage from "./features/management/pages/ManagementPage.jsx";

import LoginPage from "./features/auth/pages/LoginPage.jsx";
import RegisterPage from "./features/auth/pages/RegisterPage.jsx";
import ProfilePage from "./features/auth/pages/ProfilePage.jsx";

// Enrutamiento por hash.
const getRoute = () => window.location.hash.replace(/^#/, "") || "/";

// Rutas que requieren autenticación.
const PROTECTED = [
  "/dashboard",
  "/perfil",
  "/transacciones",
  "/transactions",
  "/gestion",

  // Se conservan las rutas antiguas.
  "/categorias",
  "/presupuestos",
];

const GUEST_ONLY = ["/login", "/registro"];

export default function App() {
  const [route, setRoute] = useState(getRoute);

  const { isAuthenticated, loading } = useAuth();

  // Escuchar cambios de navegación.
  useEffect(() => {
    const onChange = () => {
      const next = getRoute();

      if (next.startsWith("/")) {
        setRoute(next);
      }
    };

    window.addEventListener("hashchange", onChange);

    return () => {
      window.removeEventListener("hashchange", onChange);
    };
  }, []);

  const isProtected = PROTECTED.some((path) =>
    route.startsWith(path),
  );

  const isGuestOnly = GUEST_ONLY.some((path) =>
    route.startsWith(path),
  );

  // Validar autenticación.
  useEffect(() => {
    if (loading) return;

    if (isProtected && !isAuthenticated) {
      window.location.hash = "#/login";
    }

    if (isGuestOnly && isAuthenticated) {
      window.location.hash = "#/dashboard";
    }
  }, [loading, isAuthenticated, isProtected, isGuestOnly]);

  if (loading) {
    return (
      <p className="has-text-centered mt-6">
        Cargando...
      </p>
    );
  }

  if (isProtected && !isAuthenticated) {
    return null;
  }

  // MÓDULO UNIFICADO
  if (route.startsWith("/gestion")) {
    return <ManagementPage />;
  }

  // MOVIMIENTOS
  if (
    route.startsWith("/transacciones") ||
    route.startsWith("/transactions")
  ) {
    return <TransactionsPage />;
  }

  // DASHBOARD
  if (route.startsWith("/dashboard")) {
    return <DashboardPage />;
  }

  // PERFIL
  if (route.startsWith("/perfil")) {
    return <ProfilePage />;
  }

  // AUTENTICACIÓN
  if (route.startsWith("/login")) {
    return <LoginPage />;
  }

  if (route.startsWith("/registro")) {
    return <RegisterPage />;
  }

  // PÁGINA PRINCIPAL
  return <LandingPage />;
}
