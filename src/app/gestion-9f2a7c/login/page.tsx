"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Connexion impossible.");
      return;
    }
    // Uniquement une page interne de l'admin (pas de redirection ouverte).
    const next = params.get("next") || "";
    router.replace(/^\/gestion-9f2a7c(\/|$)/.test(next) ? next : "/gestion-9f2a7c");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-md animate-page-in space-y-4 rounded-2xl border border-white/60 bg-white/85 p-8 shadow-raise backdrop-blur-xl">
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white shadow-card ring-1 ring-line">
          <img src="/images/logo.png" alt="" className="h-12 w-12 object-contain" />
        </span>
        <p className="eyebrow mt-5">Espace administrateur</p>
        <h1 className="text-2xl text-ink">
          Cabinet <span className="text-gradient">M</span> Conseils
        </h1>
      </div>

      <div>
        <label className="field-label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <label className="field-label" htmlFor="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="field"
        />
      </div>

      {error && <p className="text-sm font-semibold text-wine">{error}</p>}

      <button type="submit" disabled={loading} className="btn-brand w-full disabled:opacity-60">
        {loading ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-bg px-5">
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
