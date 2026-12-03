import { useState } from "react";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await login(form.email, form.password);
      window.location.hash = "#/dashboard";
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthCard title="Iniciar sesión" subtitle="Entra para ver tu dashboard.">
      <form onSubmit={onSubmit}>
        {error && (
          <div className="notification is-danger is-light">{error}</div>
        )}
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={onChange}
          placeholder="tucorreo@email.com"
        />
        <FormField
          label="Contraseña"
          name="password"
          type="password"
          value={form.password}
          onChange={onChange}
        />
        <button
          className={`button fp-btn is-fullwidth mt-4 ${sending ? "is-loading" : ""}`}
          type="submit"
          disabled={sending}
        >
          Entrar
        </button>
      </form>
      <p className="has-text-centered mt-4 is-size-7">
        ¿No tienes cuenta? <a href="#/registro">Regístrate</a>
      </p>
    </AuthCard>
  );
}
