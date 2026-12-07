
import { useState } from "react";
import { Tags, Wallet } from "lucide-react";

import SiteHeader from "../../../shared/components/SiteHeader.jsx";
import CategoriesPage from "../../categories/pages/CategoriesPage.jsx";
import BudgetsPage from "../../budgets/pages/BudgetsPage.jsx";

export default function ManagementPage() {
  const [activeTab, setActiveTab] = useState("categories");

  return (
    <>
      <SiteHeader variant="app" />

      <main>
        <section className="section pb-0">
          <div className="container">
            <div className="mb-5">
              <h1 className="title is-3 mb-2">
                Categorías y presupuestos
              </h1>

              <p className="subtitle is-6">
                Organiza tus movimientos y administra tus límites de gasto mensuales.
              </p>
            </div>

            {/* PESTAÑAS */}
            <div
              className="buttons has-addons fp-management-tabs mb-0"
              role="tablist"
              aria-label="Gestión financiera"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "categories"}
                aria-controls="management-panel"
                className={`button ${
                  activeTab === "categories"
                    ? "is-primary"
                    : ""
                }`}
                onClick={() => setActiveTab("categories")}
              >
                <span className="icon">
                  <Tags size={17} />
                </span>
                <span>Categorías</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "budgets"}
                aria-controls="management-panel"
                className={`button ${
                  activeTab === "budgets"
                    ? "is-primary"
                    : ""
                }`}
                onClick={() => setActiveTab("budgets")}
              >
                <span className="icon">
                  <Wallet size={17} />
                </span>
                <span>Presupuestos</span>
              </button>
            </div>
          </div>
        </section>

        {/* CONTENIDO DE LA PESTAÑA */}
        <div
          id="management-panel"
          role="tabpanel"
        >
          {activeTab === "categories" ? (
            <CategoriesPage embedded />
          ) : (
            <BudgetsPage embedded />
          )}
        </div>
      </main>
    </>
  );
}
