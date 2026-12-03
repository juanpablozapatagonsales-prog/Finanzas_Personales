import { useState } from "react";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    currency: user?.currency ?? "COP",
    baseBudget: user?.baseBudget ?? 0,
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);

  const onChange = (e) => {
    setSaved(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await updateProfile({
        name: form.name,
        currency: form.currency,
        baseBudget: Number(form.baseBudget),
      });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthCard
      title="Ajustes de perfil"
      subtitle="Tu nombre, moneda y presupuesto base."
    >
      <form onSubmit={onSubmit}>
        {error && (
          <div className="notification is-danger is-light">{error}</div>
        )}
        {saved && (
          <div className="notification is-success is-light">
            Cambios guardados
          </div>
        )}
        <FormField
          label="Email"
          name="email"
          value={user?.email ?? ""}
          disabled
          onChange={() => {}}
        />
        <FormField
          label="Nombre"
          name="name"
          value={form.name}
          onChange={onChange}
        />
        <FormField
          label="Moneda"
          name="currency"
          value={form.currency}
          onChange={onChange}
          help="3 letras, por ejemplo COP, USD, EUR"
        />
        <FormField
          label="Presupuesto base"
          name="baseBudget"
          type="number"
          value={form.baseBudget}
          onChange={onChange}
        />
        <button
          className={`button fp-btn is-fullwidth mt-4 ${sending ? "is-loading" : ""}`}
          type="submit"
          disabled={sending}
        >
          Guardar cambios
        </button>
      </form>
    </AuthCard>
  );
}
