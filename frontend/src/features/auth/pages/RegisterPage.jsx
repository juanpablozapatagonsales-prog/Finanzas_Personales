import { useState } from "react";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setSending(true);
    try {
      await register(form.name, form.email, form.password);
      window.location.hash = "#/dashboard";
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthCard title="Crear cuenta" subtitle="Empieza a ordenar tu plata hoy.">
      <form onSubmit={onSubmit}>
        {error && (
          <div className="notification is-danger is-light">{error}</div>
        )}
        <FormField
          label="Nombre"
          name="name"
          value={form.name}
          onChange={onChange}
          placeholder="Tu nombre"
        />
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
          help="Mínimo 8 caracteres"
        />
        <FormField
          label="Confirmar contraseña"
          name="confirm"
          type="password"
          value={form.confirm}
          onChange={onChange}
        />
        <button
          className={`button fp-btn is-fullwidth mt-4 ${sending ? "is-loading" : ""}`}
          type="submit"
          disabled={sending}
        >
          Crear cuenta
        </button>
      </form>
      <p className="has-text-centered mt-4 is-size-7">
        ¿Ya tienes cuenta? <a href="#/login">Inicia sesión</a>
      </p>
    </AuthCard>
  );
}
