import { useTheme } from "./app/useTheme";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <main className="section">
      <div className="container">
        <div className="level">
          <div className="level-left">
            <h1 className="title">Finanzas Personales PWA</h1>
          </div>
          <div className="level-right">
            <button className="button is-primary" onClick={toggleTheme}>
              Tema: {theme === "light" ? "Claro" : "Oscuro"}
            </button>
          </div>
        </div>
        <p className="subtitle">Arquitectura Feature-Based lista.</p>
      </div>
    </main>
  );
}
