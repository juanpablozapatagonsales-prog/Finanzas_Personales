
import { useState } from "react";

import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function ProfilePage() {
  const { user, updateProfile, loading } = useAuth();

  // Esperar a que AuthProvider compruebe la sesión.
  if (loading) {
    return (
      <AuthCard
        title="Ajustes de perfil"
        subtitle="Tu nombre, moneda y presupuesto base."
      >
        <div className="has-text-centered py-5">
          <button className="button is-loading is-white">
            Cargando perfil
          </button>
        </div>
      </AuthCard>
    );
  }

  if (!user) {
    return (
      <AuthCard
        title="Ajustes de perfil"
        subtitle="No se pudo cargar la información de tu cuenta."
      >
        <div className="notification is-warning is-light">
          Inicia sesión nuevamente para consultar tus datos.
        </div>
      </AuthCard>
    );
  }

  return (
    <ProfileForm
      key={user.id}
      user={user}
      updateProfile={updateProfile}
    />
  );
}

function ProfileForm({ user, updateProfile }) {
  const [form, setForm] = useState(() => ({
    name: user.name ?? "",
    currency: user.currency ?? "COP",
    baseBudget: user.baseBudget ?? 0,
  }));

  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;

    setSaved(false);
    setError("");

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSaved(false);

    const name = form.name.trim();
    const currency = form.currency.trim().toUpperCase();
    const baseBudget = Number(form.baseBudget);

    if (!name) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (!/^[A-Z]{3}$/.test(currency)) {
      setError("La moneda debe tener exactamente tres letras, por ejemplo COP.");
      return;
    }

    if (
      !Number.isFinite(baseBudget) ||
      baseBudget < 0 ||
      baseBudget > 999999999999.99
    ) {
      setError("Ingresa un presupuesto base válido y no negativo.");
      return;
    }

    setSending(true);

    try {
      await updateProfile({
        name,
        currency,
        baseBudget,
      });

      setForm({
        name,
        currency,
        baseBudget,
      });

      setSaved(true);
    } catch (err) {
      setError(err.message || "No se pudieron guardar los cambios.");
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
          <div className="notification is-danger is-light">
            {error}
          </div>
        )}

        {saved && (
          <div className="notification is-success is-light">
            Cambios guardados correctamente.
          </div>
        )}

        <FormField
          label="Email"
          name="email"
          value={user.email ?? ""}
          disabled
          onChange={() => {}}
        />

        <FormField
          label="Nombre"
          name="name"
          value={form.name}
          onChange={onChange}
          disabled={sending}
        />

        <FormField
          label="Moneda"
          name="currency"
          value={form.currency}
          onChange={onChange}
          help="3 letras, por ejemplo COP, USD, EUR"
          maxLength={3}
          disabled={sending}
        />

        <FormField
          label="Presupuesto base"
          name="baseBudget"
          type="number"
          value={form.baseBudget}
          onChange={onChange}
          min="0"
          step="0.01"
          disabled={sending}
        />

        <button
          className={`button fp-btn is-fullwidth mt-4 ${
            sending ? "is-loading" : ""
          }`}
          type="submit"
          disabled={sending}
        >
          Guardar cambios
        </button>
      </form>
    </AuthCard>
  );
}
