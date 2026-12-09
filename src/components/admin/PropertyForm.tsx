"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Uploader from "./Uploader";
import type { PropertyFull } from "@/lib/types";
import { DOC_TYPES, PROPERTY_STATUS, PROPERTY_TYPES, RENT_PERIODS, toDateInput } from "@/lib/utils";
import { useToast } from "./Toast";

type ImageItem = { url: string; alt: string };
type DocItem = { label: string; doc_type: string; url: string; is_public: boolean };

// Brouillon local : uniquement pour la création (pas d'édition d'un bien existant).
const DRAFT_KEY = "cmc:draft:property:new";

const AMENITY_SUGGESTIONS = [
  "Compteur SBEE personnel",
  "Compteur SONEB personnel",
  "Forage",
  "Groupe électrogène",
  "Garage",
  "Parking",
  "Gardien",
  "Clôturée",
  "Climatisation",
  "Cuisine équipée",
  "Balcon",
  "Terrasse",
  "Carrelée",
  "Plafonnée",
  "Proche du goudron",
  "Titre foncier",
];

export default function PropertyForm({
  property,
  preset,
}: {
  property?: PropertyFull;
  preset?: { transaction?: string; type?: string };
}) {
  const router = useRouter();
  const toast = useToast();
  const [transaction, setTransaction] = useState<string>(
    property?.transaction ?? (preset?.transaction === "location" ? "location" : "vente")
  );
  const isNew = !property;
  const formRef = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);

  const [cover, setCover] = useState(property?.cover_image ?? "");
  const [images, setImages] = useState<ImageItem[]>(
    property?.images.map((i) => ({ url: i.url, alt: i.alt ?? "" })) ?? []
  );
  const [documents, setDocuments] = useState<DocItem[]>(
    property?.documents.map((d) => ({
      label: d.label,
      doc_type: d.doc_type,
      url: d.url,
      is_public: Boolean(d.is_public),
    })) ?? []
  );
  const [amenities, setAmenities] = useState((property?.amenities ?? []).join(", "));

  function saveDraft() {
    if (!isNew || !formRef.current) return;
    const fields: Record<string, string> = {};
    for (const [k, v] of new FormData(formRef.current).entries()) {
      if (typeof v === "string") fields[k] = v;
    }
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ fields, images, documents, amenities, cover })
      );
    } catch {
      /* mode privé / quota : on ignore */
    }
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }

  function discardDraft() {
    clearDraft();
    formRef.current?.reset();
    setImages([]);
    setDocuments([]);
    setAmenities("");
    setCover("");
    setRestored(false);
  }

  // Restauration du brouillon au montage (création uniquement).
  useEffect(() => {
    if (!isNew) return;
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(DRAFT_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as {
        fields?: Record<string, string>;
        images?: ImageItem[];
        documents?: DocItem[];
        amenities?: string;
        cover?: string;
      };
      const fields = draft.fields;
      if (fields) {
        // La section « location » n'existe qu'une fois la transaction choisie :
        // on la règle d'abord, puis on remplit les champs au rendu suivant.
        if (fields.transaction) setTransaction(fields.transaction);
        setTimeout(() => {
          const form = formRef.current;
          if (!form) return;
          for (const el of Array.from(form.elements)) {
            const input = el as HTMLInputElement;
            if (!input.name || input.name === "transaction" || input.type === "hidden") continue;
            if (input.type === "checkbox") input.checked = input.name in fields;
            else if (input.name in fields) input.value = fields[input.name];
          }
        }, 0);
      }
      if (Array.isArray(draft.images)) setImages(draft.images);
      if (Array.isArray(draft.documents)) setDocuments(draft.documents);
      if (typeof draft.amenities === "string") setAmenities(draft.amenities);
      if (typeof draft.cover === "string") setCover(draft.cover);
      setRestored(true);
    } catch {
      /* brouillon corrompu : on ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sauvegarde quand les champs "riches" (photos, docs, équipements) changent.
  useEffect(() => {
    saveDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images, documents, amenities, cover]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      slug: form.get("slug"),
      type: form.get("type"),
      transaction: form.get("transaction"),
      status: form.get("status"),
      price: form.get("price"),
      price_unit: form.get("price_unit") || "FCFA",
      price_on_request: form.get("price_on_request") === "on",
      area_sqm: form.get("area_sqm"),
      city: form.get("city"),
      district: form.get("district"),
      address: form.get("address"),
      bedrooms: form.get("bedrooms"),
      bathrooms: form.get("bathrooms"),
      living_rooms: form.get("living_rooms"),
      floors: form.get("floors"),
      year_built: form.get("year_built"),
      amenities: amenities.split(",").map((a) => a.trim()).filter(Boolean),
      excerpt: form.get("excerpt"),
      description: form.get("description") ?? "",
      legal_notes: form.get("legal_notes"),
      cover_image: cover || images[0]?.url || null,
      is_published: form.get("is_published") === "on",
      is_featured: form.get("is_featured") === "on",
      furnished: form.get("furnished") === "on",
      rent_period: form.get("rent_period") || "mois",
      deposit_months: form.get("deposit_months"),
      advance_months: form.get("advance_months"),
      agency_fee_months: form.get("agency_fee_months"),
      available_from: form.get("available_from") || null,
      meta_title: form.get("meta_title"),
      meta_description: form.get("meta_description"),
      images,
      documents,
    };

    const response = await fetch(
      property ? `/api/admin/properties/${property.id}` : "/api/admin/properties",
      {
        method: property ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await response.json().catch(() => ({}));
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "Enregistrement impossible.");
      toast(data.error || "Enregistrement impossible.", "error");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    clearDraft();
    toast(property ? "Bien mis à jour." : "Bien créé.");
    router.push(transaction === "location" ? "/gestion-9f2a7c/biens?transaction=location" : "/gestion-9f2a7c/biens");
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} onChange={saveDraft} className="space-y-6">
      {error && (
        <p className="rounded-md border border-wine/30 bg-wine/5 p-3 text-sm font-semibold text-wine">
          {error}
        </p>
      )}

      {restored && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-brand/30 bg-brand/5 p-3 text-sm text-ink-dim">
          <span>Brouillon non enregistré restauré.</span>
          <button type="button" onClick={discardDraft} className="font-bold text-wine hover:underline">
            Effacer le brouillon
          </button>
        </div>
      )}

      {/* Informations principales */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg text-ink">Informations principales</h2>

        <div>
          <label className="field-label" htmlFor="title">Titre du bien *</label>
          <input id="title" name="title" required defaultValue={property?.title} className="field" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="type">Type</label>
            <select id="type" name="type" defaultValue={property?.type ?? (PROPERTY_TYPES.some((t) => t.value === preset?.type) ? preset?.type : "parcelle")} className="field">
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="transaction">Transaction</label>
            <select id="transaction" name="transaction" value={transaction} onChange={(e) => setTransaction(e.target.value)} className="field">
              <option value="vente">À vendre</option>
              <option value="location">À louer</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="status">Statut</label>
            <select id="status" name="status" defaultValue={property?.status ?? "disponible"} className="field">
              {PROPERTY_STATUS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="price">{transaction === "location" ? "Loyer" : "Prix"}</label>
            <input id="price" name="price" type="number" min="0" step="any" inputMode="numeric" defaultValue={property?.price ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="price_unit">Devise</label>
            <input id="price_unit" name="price_unit" defaultValue={property?.price_unit ?? "FCFA"} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="area_sqm">Superficie (m²)</label>
            <input id="area_sqm" name="area_sqm" type="number" step="0.01" defaultValue={property?.area_sqm ?? ""} className="field" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="price_on_request" defaultChecked={Boolean(property?.price_on_request)} />
          Afficher « Prix sur demande »
        </label>
      </section>

      {/* Conditions de location */}
      {transaction === "location" && (
        <section className="card animate-page-in space-y-4 rounded-xl border-brand-light/30 p-6 ring-1 ring-brand-light/20">
          <div>
            <h2 className="text-lg text-ink">Conditions de location</h2>
            <p className="mt-1 text-xs text-ink-faint">
              Affichées sur la page « Maisons à louer » et sur la fiche du logement.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="field-label" htmlFor="rent_period">Loyer payé</label>
              <select id="rent_period" name="rent_period" defaultValue={property?.rent_period ?? "mois"} className="field">
                {RENT_PERIODS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="advance_months">Avance (mois)</label>
              <input id="advance_months" name="advance_months" type="number" min="0" max="36" defaultValue={property?.advance_months ?? ""} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="deposit_months">Caution (mois)</label>
              <input id="deposit_months" name="deposit_months" type="number" min="0" max="36" defaultValue={property?.deposit_months ?? ""} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="agency_fee_months">Frais d&apos;agence (mois)</label>
              <input id="agency_fee_months" name="agency_fee_months" type="number" min="0" max="12" defaultValue={property?.agency_fee_months ?? ""} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="available_from">Disponible le</label>
              <input id="available_from" name="available_from" type="date" defaultValue={toDateInput(property?.available_from)} className="field" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" name="furnished" defaultChecked={Boolean(property?.furnished)} className="h-4 w-4 accent-[#8D4B00]" />
            Logement meublé
          </label>
        </section>
      )}
      {transaction !== "location" && (
        <>
          <input type="hidden" name="rent_period" value={property?.rent_period ?? "mois"} />
        </>
      )}

      {/* Localisation */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg text-ink">Localisation</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="city">Ville</label>
            <input id="city" name="city" defaultValue={property?.city ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="district">Quartier</label>
            <input id="district" name="district" defaultValue={property?.district ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="address">Adresse / repère</label>
            <input id="address" name="address" defaultValue={property?.address ?? ""} className="field" />
          </div>
        </div>
      </section>

      {/* Détails maison */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg text-ink">Détails du bâti (maisons / appartements)</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div>
            <label className="field-label" htmlFor="bedrooms">Chambres</label>
            <input id="bedrooms" name="bedrooms" type="number" min="0" defaultValue={property?.bedrooms ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="living_rooms">Salons</label>
            <input id="living_rooms" name="living_rooms" type="number" min="0" defaultValue={property?.living_rooms ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="bathrooms">Salles d&apos;eau</label>
            <input id="bathrooms" name="bathrooms" type="number" min="0" defaultValue={property?.bathrooms ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="floors">Niveaux</label>
            <input id="floors" name="floors" type="number" min="0" defaultValue={property?.floors ?? ""} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="year_built">Année</label>
            <input id="year_built" name="year_built" type="number" min="1900" max="2100" defaultValue={property?.year_built ?? ""} className="field" />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="amenities">Équipements (séparés par des virgules)</label>
          <input
            id="amenities"
            value={amenities}
            onChange={(e) => setAmenities(e.target.value)}
            placeholder="Forage, Garage, Clôturée"
            className="field"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AMENITY_SUGGESTIONS.map((a) => {
              const list = amenities.split(",").map((x) => x.trim()).filter(Boolean);
              const on = list.some((x) => x.toLowerCase() === a.toLowerCase());
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() =>
                    setAmenities(
                      (on ? list.filter((x) => x.toLowerCase() !== a.toLowerCase()) : [...list, a]).join(", ")
                    )
                  }
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    on ? "border-transparent bg-brand text-white" : "border-line-strong text-ink-dim hover:border-brand-light hover:text-brand"
                  }`}
                >
                  {on ? "✓ " : "+ "}
                  {a}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contenu */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg text-ink">Description</h2>
        <div>
          <label className="field-label" htmlFor="excerpt">Résumé court (liste)</label>
          <input id="excerpt" name="excerpt" maxLength={320} defaultValue={property?.excerpt ?? ""} className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="description">Description complète</label>
          <textarea id="description" name="description" rows={8} defaultValue={property?.description ?? ""} className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="legal_notes">Note juridique du cabinet</label>
          <textarea id="legal_notes" name="legal_notes" rows={4} defaultValue={property?.legal_notes ?? ""} className="field" />
        </div>
      </section>

      {/* Photos */}
      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg text-ink">Photos</h2>
          <Uploader label="+ Ajouter des photos" onUploaded={(url) => setImages((prev) => [...prev, { url, alt: "" }])} />
        </div>

        {images.length === 0 && <p className="text-sm text-ink-faint">Aucune photo pour le moment.</p>}

        <div className="grid gap-4 sm:grid-cols-3">
          {images.map((image, index) => (
            <div key={`${image.url}-${index}`} className="rounded-md border border-line p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-bg-alt">
                <Image src={image.url} alt={image.alt || "Photo"} fill sizes="200px" className="object-cover" />
              </div>
              <input
                value={image.alt}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) => (i === index ? { ...item, alt: e.target.value } : item))
                  )
                }
                placeholder="Texte alternatif (SEO)"
                className="field mt-2 text-xs"
              />
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="flex gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      setImages((prev) => {
                        const next = [...prev];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        return next;
                      })
                    }
                    className="grid h-6 w-6 place-items-center rounded border border-line-strong disabled:opacity-30"
                    aria-label="Déplacer vers la gauche"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={index === images.length - 1}
                    onClick={() =>
                      setImages((prev) => {
                        const next = [...prev];
                        [next[index + 1], next[index]] = [next[index], next[index + 1]];
                        return next;
                      })
                    }
                    className="grid h-6 w-6 place-items-center rounded border border-line-strong disabled:opacity-30"
                    aria-label="Déplacer vers la droite"
                  >
                    →
                  </button>
                </span>
                <button
                  type="button"
                  onClick={() => setCover(image.url)}
                  className={cover === image.url || (!cover && index === 0) ? "font-bold text-brand" : "text-ink-dim hover:text-brand"}
                >
                  {cover === image.url || (!cover && index === 0) ? "★ Principale" : "Principale"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (cover === image.url) setCover("");
                    setImages((prev) => prev.filter((_, i) => i !== index));
                  }}
                  className="font-bold text-wine"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Documents */}
      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg text-ink">Documents (titre foncier, plan, PDF)</h2>
          <Uploader
            label="+ Ajouter un document"
            accept="application/pdf,image/jpeg,image/png"
            onUploaded={(url) =>
              setDocuments((prev) => [...prev, { label: "Document", doc_type: "autre", url, is_public: false }])
            }
          />
        </div>

        {documents.length === 0 && <p className="text-sm text-ink-faint">Aucun document.</p>}

        <div className="space-y-3">
          {documents.map((doc, index) => (
            <div key={`${doc.url}-${index}`} className="grid gap-3 rounded-md border border-line p-3 sm:grid-cols-[1.2fr_1fr_auto_auto]">
              <input
                value={doc.label}
                onChange={(e) =>
                  setDocuments((prev) => prev.map((d, i) => (i === index ? { ...d, label: e.target.value } : d)))
                }
                placeholder="Intitulé"
                className="field text-sm"
              />
              <select
                value={doc.doc_type}
                onChange={(e) =>
                  setDocuments((prev) => prev.map((d, i) => (i === index ? { ...d, doc_type: e.target.value } : d)))
                }
                className="field text-sm"
              >
                {DOC_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={doc.is_public}
                  onChange={(e) =>
                    setDocuments((prev) =>
                      prev.map((d, i) => (i === index ? { ...d, is_public: e.target.checked } : d))
                    )
                  }
                />
                Visible publiquement
              </label>
              <button
                type="button"
                onClick={() => setDocuments((prev) => prev.filter((_, i) => i !== index))}
                className="text-xs font-bold text-wine"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SEO + publication */}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg text-ink">Référencement et publication</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="slug">Slug (URL)</label>
            <input id="slug" name="slug" defaultValue={property?.slug ?? ""} placeholder="généré automatiquement" className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="meta_title">Titre SEO</label>
            <input id="meta_title" name="meta_title" maxLength={190} defaultValue={property?.meta_title ?? ""} className="field" />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="meta_description">Description SEO (160 caractères)</label>
          <input id="meta_description" name="meta_description" maxLength={320} defaultValue={property?.meta_description ?? ""} className="field" />
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="is_published" defaultChecked={Boolean(property?.is_published)} />
            Publier sur le site
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="is_featured" defaultChecked={Boolean(property?.is_featured)} />
            Mettre à la une
          </label>
        </div>
      </section>

      <div className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-line bg-bg/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5">
        <button type="submit" disabled={saving} className="btn-brand disabled:opacity-60">
          {saving ? "Enregistrement…" : property ? "Mettre à jour le bien" : "Créer le bien"}
        </button>
        <button
          type="button"
          onClick={() => {
            clearDraft();
            router.push(transaction === "location" ? "/gestion-9f2a7c/biens?transaction=location" : "/gestion-9f2a7c/biens");
          }}
          className="btn-ghost"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
