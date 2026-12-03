import { useEffect, useState } from 'react';
import LandingPage from './features/landing/pages/LandingPage.jsx';
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx';

// Enrutado mínimo por hash (#/ , #/dashboard). Si el equipo añade react-router, se reemplaza aquí.
const getRoute = () => window.location.hash.replace(/^#/, '') || '/';

export default function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onChange = () => {
      const next = getRoute();
      if (next.startsWith('/')) setRoute(next); // ignora anclas internas como #funciones
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route.startsWith('/dashboard') ? <DashboardPage /> : <LandingPage />;
}
