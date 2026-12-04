
import { useEffect, useState } from "react";

import { useAuth } from "./features/auth/hooks/useAuth.js";

import LandingPage from "./features/landing/pages/LandingPage.jsx";
import DashboardPage from "./features/dashboard/pages/DashboardPage.jsx";
import TransactionsPage from "./features/transactions/pages/TransactionsPage.jsx";
import LoginPage from "./features/auth/pages/LoginPage.jsx";
import RegisterPage from "./features/auth/pages/RegisterPage.jsx";
import ProfilePage from "./features/auth/pages/ProfilePage.jsx";
import TransactionsPage from "./features/transactions/pages/TransactionsPage.jsx";

// Enrutado mínimo por hash (#/, #/dashboard, #/transacciones o #/transactions, #/login, #/registro, #/perfil).
const getRoute = () => window.location.hash.replace(/^#/, "") || "/";

const PROTECTED = ["/dashboard", "/transactions", "/perfil"];
const GUEST_ONLY = ["/login", "/registro"];
const getRoute = () => window.location.hash.replace(/^#/, "") || "/";

const PROTECTED = [
  "/dashboard",
  "/perfil",
  "/transacciones",
];

const GUEST_ONLY = [
  "/login",
  "/registro",
];

export default function App() {
  const [route, setRoute] = useState(getRoute);

  const { isAuthenticated, loading } = useAuth();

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

  const isProtected = PROTECTED.some((p) => route.startsWith(p));
  const isGuestOnly = GUEST_ONLY.some((p) => route.startsWith(p));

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

  if (route.startsWith("/transacciones")) {
    return <TransactionsPage />;
  }

  if (route.startsWith("/dashboard")) {
    return <DashboardPage />;
  }

  if (route.startsWith("/perfil")) {
    return <ProfilePage />;
  }

  if (route.startsWith("/login")) {
    return <LoginPage />;
  }

  if (route.startsWith("/registro")) {
    return <RegisterPage />;
  }

  if (route.startsWith("/dashboard")) return <DashboardPage />;
  if (route.startsWith("/transactions")) return <TransactionsPage />;
  if (route.startsWith("/perfil")) return <ProfilePage />;
  if (route.startsWith("/login")) return <LoginPage />;
  if (route.startsWith("/registro")) return <RegisterPage />;
  return <LandingPage />;
}