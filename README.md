# Cabinet M Conseils — site + espace d'administration

Site vitrine, catalogue immobilier et **Maisons à louer** du Cabinet M Conseils
(Fidjrossè, Cotonou, Bénin).

- **Next.js 14** (App Router, React Server Components), rendu serveur pour le SEO
- **MySQL 8 / MariaDB** via `mysql2`, avec des requêtes préparées uniquement
- **Tailwind CSS** avec la palette d'origine du cabinet : cuivre `#8D4B00` sur fond crème
  `#FBF8FC`, anthracite pour les sections sombres. Polices Sora (titres) et Inter (texte).
- Design sobre : aplats de couleur, sans effets décoratifs. Animations discrètes uniquement
  (apparition douce au défilement, compteurs), sans dépendance (`src/components/Motion.tsx`).
  Elles sont coupées automatiquement si l'appareil demande moins d'animations.
- **Espace admin** protégé (JWT httpOnly + bcrypt, sessions révocables)

## Pages publiques

| URL | Contenu |
| --- | --- |
| `/` | Accueil : présentation, expertises, logements à louer, biens à la une, méthode |
| `/maisons-a-louer` | Logements à louer avec filtres (type, ville, quartier, chambres, budget, meublé, disponibilité, tri) |
| `/services` | Les 5 services, onglets reliés aux ancres `#redaction`, `#immobilier`… |
| `/biens-immobiliers` | Tous les biens (vente et location), filtrables |
| `/biens-immobiliers/[slug]` | Fiche : galerie plein écran, conditions de location, documents, note juridique |
| `/blog`, `/blog/[slug]` | Articles publiés depuis l'admin |
| `/a-propos`, `/contact`, `/confidentialite` | Pages institutionnelles |
| `/sitemap.xml`, `/robots.txt` | Générés dynamiquement |

## Espace administrateur : `/gestion-9f2a7c`

| Menu | Ce qu'on y fait |
| --- | --- |
| Tableau de bord | Chiffres clés, derniers biens, derniers messages, biens les plus consultés |
| Maisons à louer | Liste filtrée des locations, avec le bouton « + Ajouter un logement » |
| Tous les biens | Filtres, publication en un clic, statut, mise à la une, duplication, suppression |
| Blog | Rédaction et publication d'articles |
| Messages | Filtres (non lus, demandes sur un bien), recherche, réponse email ou WhatsApp |
| Utilisateurs | *(administrateurs)* créer, désactiver, changer le rôle, réinitialiser le mot de passe |
| Mon compte | Modifier son nom et son mot de passe (déconnecte les autres appareils) |

Champs propres à la location : loyer par mois, par an ou par jour, avance, caution, frais
d'agence (en mois), date de disponibilité, meublé, nombre de salons.

## Installation

```bash
npm install
cp .env.example .env        # renseigner DB_* et AUTH_SECRET (openssl rand -hex 32)
npm run db:init             # nouvelle base : crée les tables
npm run db:migrate          # base existante : ajoute les colonnes « location »
npm run admin:create -- admin@cabinetmconseil.com "MotDePasseTresFort!2026" "Administrateur"
npm run dev                 # http://localhost:3000
```

> Les colonnes manquantes sont aussi ajoutées **automatiquement** au premier
> besoin (`src/lib/schema.ts`). `npm run db:migrate` sert à le faire explicitement.

### Photos et documents

- **Sur Vercel** : définir `BLOB_READ_WRITE_TOKEN`. Les fichiers vont alors sur Vercel Blob.
- **Sur un VPS** : sans ce jeton, les fichiers sont enregistrés sur le disque du serveur
  (`storage/uploads`, ou le dossier indiqué par `UPLOAD_DIR`) et servis par `/uploads/...`.
  Ce dossier doit être persistant et sauvegardé.

## Sécurité

- Mots de passe hachés **bcrypt** (coût 12). Politique : 10 caractères minimum, avec
  majuscule, minuscule et chiffre.
- Session **JWT HS256** en cookie `httpOnly`, `SameSite=Lax`, `Secure` en production, valable 8 h.
- Chaque requête admin vérifie en base que le compte est actif et que sa session n'a pas
  été révoquée (`session_version`). Un changement de mot de passe ou une désactivation
  coupe immédiatement les sessions ouvertes.
- Rôles : un **éditeur** gère les biens, le blog et les messages ; un **administrateur**
  gère en plus les comptes. Il est impossible de supprimer, désactiver ou rétrograder le
  dernier administrateur actif, ou son propre compte.
- Verrouillage du compte après 5 échecs (15 min). Limitation de débit sur la connexion et
  sur le formulaire de contact.
- Requêtes préparées partout, avec `multipleStatements: false`. Validation **Zod** de toutes
  les entrées.
- Téléversements : signature binaire vérifiée (JPG, PNG, WEBP, PDF), 8 Mo maximum, nom
  régénéré côté serveur, protection contre la traversée de répertoire.
- Redirection après connexion limitée aux pages de l'admin (pas de redirection ouverte).

## Arborescence

```
db/                    schema.sql, seed.sql
scripts/               init-db.mjs, migrate.mjs, create-admin.mjs
src/app/(site)/        pages publiques (dont maisons-a-louer)
src/app/gestion-9f2a7c espace d'administration
src/app/api/           routes API (admin, contact, compteur de vues)
src/components/        composants UI (Motion, RentalCard, Gallery…)
src/lib/               db, auth, session, schema (migrations), requêtes, validation
```
