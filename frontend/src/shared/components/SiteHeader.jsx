
import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/useTheme.js";
import { useAuth } from "../../features/auth/hooks/useAuth.js";



const LINKS = {
  landing: [
    ["#funciones", "Funciones"],
    ["#como-funciona", "Cómo funciona"],
  ],
  app: [
    ["#/", "Inicio"],
    ["#/dashboard", "Dashboard"],
    ["#/transacciones", "Movimientos"],
    ["#/gestion", "Categorías y presupuestos"],
  ],
};


export function Logo() {
  return (
    <span className="fp-logo">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="3" y="18" width="6" height="12" rx="1.5" fill="#f5b324" />
        <rect x="12" y="12" width="6" height="18" rx="1.5" fill="#f5b324" />
        <rect x="21" y="20" width="6" height="10" rx="1.5" fill="#f5b324" />
        <path
          d="M3 10l8-5 8 4 10-6"
          stroke="#d4573a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span>
        Finanzas
        <small>ADMINISTRADOR PERSONAL</small>
      </span>
    </span>
  );
}

export default function SiteHeader({ variant = "landing" }) {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  const dark = theme === "dark";

  const handleLogout = () => {
    setOpen(false);
    logout();
    window.location.hash = "#/login";
  };

  return (
    <>
      <div className="fp-topbar">
        <div className="container is-flex is-justify-content-space-between is-align-items-center">
          <span>Gratis · Instalable como app · Funciona sin conexión</span>

          <button
            className="fp-iconbtn"
            onClick={toggleTheme}
            aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>

      <nav className="navbar fp-navbar" aria-label="principal">
        <div className="container">
          <div className="navbar-brand">
            <a className="navbar-item" href="#/" aria-label="Inicio">
              <Logo />
            </a>

            <button
              type="button"
              className={`navbar-burger ${open ? "is-active" : ""}`}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="fp-navbar-menu"
              onClick={() => setOpen(!open)}
              style={{ border: 0, background: "none" }}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>

          <div
            id="fp-navbar-menu"
            className={`navbar-menu ${open ? "is-active" : ""}`}
          >
            <div className="navbar-end is-align-items-center">
              {(LINKS[variant] || LINKS.landing).map(([href, label]) => (
                <a
                  key={href}
                  className="navbar-item"
                  href={href}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}

              {isAuthenticated ? (
                <>
                  <a
                    className="navbar-item"
                    href="#/perfil"
                    onClick={() => setOpen(false)}
                  >
                    Perfil
                  </a>

                  <div className="navbar-item">
                    <button
                      className="button fp-btn-ghost"
                      onClick={handleLogout}
                    >
                      Salir
                    </button>
                  </div>
                </>
              ) : (
                <a
                  className="navbar-item"
                  href="#/login"
                  onClick={() => setOpen(false)}
                >
                  Iniciar sesión
                </a>
              )}

              {variant === "landing" && (
                <div className="navbar-item">
                  <a className="button fp-btn" href="#/dashboard">
                    Ver dashboard
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
