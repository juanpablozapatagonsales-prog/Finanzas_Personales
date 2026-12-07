import { ArrowRight, BarChart3, Download, Lock, Search, Smartphone, Tags, WalletCards } from 'lucide-react';
import SiteHeader from '../../../shared/components/SiteHeader.jsx';
import { useReveal } from '../../../shared/hooks/useReveal.js';

const FEATURES = [
  { icon: Lock, title: 'Cuenta y perfil', text: 'Registro e inicio de sesión con JWT, sesión persistente, moneda y presupuesto base.' },
  { icon: BarChart3, title: 'Dashboard analítico', text: 'Balance del mes, KPIs y gráficos comparativos por categoría.' },
  { icon: WalletCards, title: 'Transacciones', text: 'Crea, edita, elimina y lista ingresos y gastos con fecha, monto y descripción.' },
  { icon: Search, title: 'Filtros y búsqueda', text: 'Filtra por fechas, tipo y categoría, o busca por texto.' },
  { icon: Tags, title: 'Categorías y presupuestos', text: 'Límites mensuales por categoría con alertas visuales al superarlos.' },
  { icon: Download, title: 'App instalable', text: 'PWA: instálala en tu celular o PC y abre la interfaz sin conexión.' },
];
const STEPS = [
  ['Crea tus categorías', 'Alimentación, Transporte, Salario… con un límite mensual si quieres.'],
  ['Registra tus movimientos', 'Anota cada ingreso o gasto en segundos, desde cualquier dispositivo.'],
  ['Revisa tu dashboard', 'Mira tu balance, tu ahorro y qué categorías se pasaron del presupuesto.'],
];
const SAMPLE = [['Alimentación', 130, '#d1495b'], ['Vivienda', 93, '#343a46'], ['Transporte', 85, '#f5b324']];

export default function LandingPage() {
  useReveal();
  return (
    <>
      <SiteHeader variant="landing" />

      <header className="fp-hero">
        <div className="container">
          <div className="columns is-vcentered">
            <div className="column is-12-mobile is-6-desktop fp-enter">
              <h1>Tus finanzas, claras y bajo control.</h1>
              <p className="lead mt-4 mb-5">Registra ingresos y gastos, fija presupuestos por categoría y entiende tu mes en un solo vistazo.</p>
              <div className="buttons">
                <a className="button is-medium fp-btn" href="#/dashboard">Ver mi dashboard <ArrowRight size={18} className="ml-2" /></a>
                <a className="button is-medium fp-btn-ghost" href="#como-funciona">Cómo funciona</a>
              </div>
            </div>
            <div className="column is-12-mobile is-5-desktop is-offset-1-desktop fp-enter" style={{ animationDelay: '.15s' }}>
              <div className="fp-preview" aria-label="Ejemplo de presupuestos del mes">
                <p className="fp-muted is-size-7">Balance de diciembre</p>
                <p className="title is-3 fp-income fp-num mb-4">$ 2.270.000</p>
                {SAMPLE.map(([name, pct, color]) => (
                  <div key={name} className="mb-3">
                    <div className="is-flex is-justify-content-space-between is-size-7 mb-1">
                      <span>{name}</span><strong className={pct > 100 ? 'fp-expense' : ''}>{pct}%</strong>
                    </div>
                    <div className="fp-bar"><span style={{ width: `${Math.min(pct, 100)}%`, background: color }} /></div>
                  </div>
                ))}
                <p className="is-size-7 fp-expense">Alimentación superó su límite.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container fp-strip px-4">
        <div className="box">
          <div className="columns is-vcentered">
            {[[Smartphone, 'Responsive', 'Se adapta a cualquier pantalla'], [Download, 'Instalable (PWA)', 'Funciona sin conexión'], [Lock, 'Acceso seguro', 'Autenticación con JWT']].map(([Icon, t, s]) => (
              <div key={t} className="column is-full-mobile is-one-third-desktop is-flex is-align-items-center" style={{ gap: '.9rem' }}>
                <span className="fp-chip"><Icon size={22} /></span>
                <div><p className="has-text-weight-bold">{t}</p><p className="is-size-7 fp-muted">{s}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="funciones" className="section">
        <div className="container">
          <h2 className="title is-2 has-text-centered mb-2" data-reveal>Todo lo que necesitas</h2>
          <p className="subtitle has-text-centered mb-6" data-reveal>Los módulos que ordenan tu plata, en una sola app.</p>
          <div className="columns is-multiline">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="column is-full-mobile is-half-tablet is-one-third-desktop" data-reveal style={{ '--d': `${(i % 3) * 0.1}s` }}>
                <div className="box is-hover" style={{ height: '100%' }}>
                  <span className="fp-chip is-orange mb-3"><Icon size={22} /></span>
                  <h3 className="title is-5 mb-2">{title}</h3>
                  <p className="fp-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="section pt-0">
        <div className="container">
          <h2 className="title is-2 has-text-centered mb-6" data-reveal>Cómo funciona</h2>
          <div className="columns">
            {STEPS.map(([t, s], i) => (
              <div key={t} className="column" data-reveal style={{ '--d': `${i * 0.12}s` }}>
                <div className="box is-hover" style={{ height: '100%' }}>
                  <span className="fp-chip mb-3 has-text-weight-bold is-size-5">{i + 1}</span>
                  <h3 className="title is-5 mb-2">{t}</h3>
                  <p className="fp-muted">{s}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container" data-reveal>
          <div className="fp-cta has-text-centered">
            <h2 className="title is-2 mb-3">Empieza a ordenar tu plata hoy</h2>
            <p className="mb-5" style={{ opacity: 0.9 }}>Entra a tu dashboard y mira cómo va tu mes.</p>
            <a className="button is-medium fp-btn" href="#/dashboard">Ir al dashboard <ArrowRight size={18} className="ml-2" /></a>
          </div>
        </div>
      </section>

      <footer className="fp-footer"><strong>Finanzas Personales</strong> · Proyecto académico</footer>
    </>
  );
}
