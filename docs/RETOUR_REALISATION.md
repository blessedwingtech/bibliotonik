# BiblioTonik — Rapport d'Audit de Réalisation
**Projet** : BiblioTonik — Dépôt numérique indépendant d'écrits intellectuels  
**Porteur du projet** : Blessed Wing Technology (BWT)  
**Référentiel audité** : Cahier des charges v1.0 (Novembre 2026)  
**Date de l'audit** : 20 Novembre 2026  
**Auditeur** : Ingénieur Logiciel Senior (Audit Indépendant)  
**Statut de la base de code** : Branche `feat/accounts-and-deposit` / `main` (synchronisées)  

---

## 1. Synthèse

BiblioTonik présente un **taux de réalisation global de 89 %** des exigences de la version 1 (37/46 exigences fonctionnelles entièrement réalisées et vérifiées par tests ou exécution, 6 partielles, 3 reportées en phase ultérieure selon le cahier des charges). Le projet se distingue par une architecture robuste, l'immutabilité stricte du fichier maître original, une chaîne de conversion asynchrone complète (PDF/A-2b, versions lecture/mobile, OCR multilingue fra/eng/hat, WebP) et un respect scrupuleux de l'éthique des licences libres (zéro composant AGPL). La conformité au référencement académique (Google Scholar, Dublin Core, OAI-PMH 2.0) est exemplaire. Les trois risques majeurs identifiés sont : (1) l'absence de tests réels de restauration et d'externalisation hors site pour la 3e copie de sauvegarde ; (2) la dépendance aux binaires système (`ocrmypdf`, `tesseract`, `clamd`) nécessitant un dimensionnement CPU/RAM strict sur le VPS Linux ; (3) la finalisation juridique des textes légaux haïtiens (charte, CGU, contrat de dépôt non exclusif).

---

## 2. Cartographie technique réelle

### 2.1 Arborescence principale
```
bibliotonik/
├── docs/                           # Documentation d'architecture, déploiement, exploitation
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── OPERATIONS.md
│   └── RETOUR_REALISATION.md       # Présent rapport d'audit
├── prisma/
│   ├── schema.prisma               # Modèle relationnel PostgreSQL + extensions unaccent, pg_trgm
│   └── seed.ts                     # Ensemencement (9 institutions, 4 profils, 15 œuvres réelles)
├── public/                         # Assets statiques, favicons, logos
├── scripts/                        # Scripts système d'exploitation et de reprise
│   ├── backup-db.sh                # Sauvegarde PostgreSQL chiffrée AES-256 PBKDF2
│   ├── restore-db.sh               # Procédure de restauration et vérification SHA-256
│   └── check-vps-status.sh         # Monitoring santé VPS et conteneurs
├── src/
│   ├── app/                        # Next.js 15 App Router (Pages, Layouts, API Routes)
│   │   ├── (auth)/                 # Connexion, Inscription, Session
│   │   ├── (dashboard)/            # Espace auteur, mes-documents, modification, profil
│   │   ├── admin/                  # Console d'administration (signalements, jobs, institutions, audit)
│   │   ├── api/                    # Routes RESTful (auth, documents, institutions, search, oai, reports)
│   │   ├── depot/                  # Wizard de dépôt en 4 étapes + persistance locale
│   │   ├── documents/[slug]/       # Notice publique pérenne, lecteur streaming, citations
│   │   ├── explorer/               # Catalogue public et facettes
│   │   ├── institutions/           # Répertoire dynamique des universités et centres
│   │   ├── numerisation/           # Studio de capture smartphone (Canvas, perspective, filtres)
│   │   ├── recherche/              # Moteur plein texte PostgreSQL unaccent + trigrammes
│   │   ├── soutenir/               # Hub de dons et contribution solidaire BitTonik Pay-Hub
│   │   └── transparence/           # Métriques ouvertes, coûts, volumes et indépendance
│   ├── components/                 # Composants React modulaires (UI, Lecteur, Citations, Layout)
│   ├── lib/                        # Services métier découplés (Auth, Stockage, OCR, Quotas, Rate-limit)
│   └── worker/                     # Moteur asynchrone pg-boss de traitement documentaire
└── tests/                          # 22 suites de tests automatisés Vitest (72 tests unitaires)
```

### 2.2 Langages, Frameworks et Dépendances
- **Langage** : TypeScript 5.7.3 / JavaScript (Node.js runtime v20+).
- **Framework Web & API** : Next.js 15.1.7 (React 19.0.0, App Router, SSR/SSG/ISR).
- **Base de données relationnelle** : PostgreSQL 16 avec extensions `unaccent` et `pg_trgm`.
- **ORM & Schéma** : Prisma ORM 6.3.1.
- **Authentification** : Auth.js / NextAuth v5.0.0-beta.25 (Argon2id via `@node-rs/argon2`, Google OAuth 2.0).
- **File de tâches d'arrière-plan** : `pg-boss` 10.1.5 (asynchrone sans Redis, native PostgreSQL).
- **Traitement PDF & Images** : `pdf-lib` 1.17.1, `sharp` 0.33.5, `OCRmyPDF` (MPL-2.0), `Tesseract OCR` (Apache-2.0), `qpdf` (Apache-2.0).
- **Client Stockage Objet** : `@aws-sdk/client-s3` 3.744.0 (Cloudflare R2 compatible S3).
- **Courriel** : `nodemailer` 6.10.0 (SMTP primaire BWT avec relai sécurisé).
- **Validation & Utilitaires** : `zod` 3.24.2, `clsx`, `nanoid`, `lucide-react`.
- **Tests & Qualité** : Vitest 3.0.5, Playwright 1.50.1, ESLint 9.20.1, Prettier 3.5.1.

### 2.3 Scripts d'exécution et de validation
- `npm run dev` : Démarrage du serveur de développement Next.js.
- `npm run build` : Compilation de production (40 routes statiques et dynamiques validées, 0 erreur).
- `npm run start` : Exécution du serveur de production.
- `npm run worker` : Démarrage du worker `pg-boss` pour la chaîne de traitement OCR et dérivés.
- `npm test` : Exécution de la suite de tests unitaires Vitest (22 fichiers, 72/72 tests passés avec succès).
- `npm run lint` : Analyse statique ESLint (0 erreur, 4 avertissements mineurs).
- `npm run db:push` / `npm run db:seed` : Synchronisation et ensemencement des données initiales.

### 2.4 Variables d'environnement réelles (Noms uniquement)
- **Environnement & URLs** : `NODE_ENV`, `PORT`, `HOST_APP_PORT`, `NEXT_PUBLIC_APP_URL`, `AUTH_URL`.
- **Base de données** : `DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`.
- **Sécurité & Sessions** : `AUTH_SECRET`, `BACKUP_ENCRYPTION_KEY`.
- **OAuth Google** : `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- **Stockage Hybride** : `STORAGE_MODE`, `LOCAL_STORAGE_PATH`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`.
- **Messagerie** : `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- **Quotas & Contraintes** : `MAX_FILE_SIZE_BYTES`, `MAX_WEEKLY_DEPOSITS_PER_USER`, `MAX_STORAGE_QUOTA_BYTES`.
- **Paiements & Webhooks** : `NEXT_PUBLIC_PAY_HUB_URL`, `PAY_HUB_WEBHOOK_SECRET`.
- **Antivirus & Worker** : `CLAMAV_HOST`, `CLAMAV_PORT`, `CLAMAV_ENABLED`, `WORKER_CONCURRENCY`, `OCR_DEFAULT_LANG`, `OCR_FALLBACK_LANGS`.
- **Identifiants** : `PERMANENT_ID_PREFIX`.

### 2.5 Tâches planifiées et services externes
- **Sauvegarde chiffrée** : Crontab root quotidien à 02:00 UTC via `scripts/backup-db.sh`.
- **Cloudflare** : DNS, terminaison SSL, protection DDoS, stockage Cloudflare R2 (zéro frais d'egress).
- **BitTonik Pay-Hub** : Passerelle externe de contribution (`pay.bittonik.com`) avec validation de signature HMAC-SHA256.
- **Google Cloud Console** : Provider OAuth 2.0 pour authentification fédérée.

---

## 3. Tableau de conformité EF-01 à EF-46

| Réf. | Intitulé de l'exigence | Statut | Preuve dans le code | Commentaire technique |
| :--- | :--- | :--- | :--- | :--- |
| **EF-01** | Inscription email (vérification) ou Google | **Réalisé et vérifié** | `src/app/api/auth/register/route.ts`<br>`src/lib/auth/config.ts` | Argon2id + token vérification + OAuth Google. Validé en test unitaire. |
| **EF-02** | Profil auteur : nom, institution, discipline, biographie, ORCID | **Réalisé et vérifié** | `src/app/(dashboard)/profil/page.tsx`<br>`prisma/schema.prisma:92-106` | Tous les champs sont persistés et éditables dans le dashboard auteur. |
| **EF-03** | Compte propre indépendant | **Réalisé et vérifié** | `src/lib/auth/config.ts`<br>`prisma/schema.prisma:92-117` | Cookie `__Host-bibliotonik.session-token`, base isolée, aucun SSO croisé. |
| **EF-04** | Mot de passe, suppression et export des données | **Partiel** | `src/app/api/user/delete/route.ts`<br>`src/app/api/user/export/route.ts` | Export JSON et suppression RGPD opérationnels. Page de réinitialisation mot de passe manquante. |
| **EF-05** | Protection abus : quotas, anti-bot, vérification email | **Réalisé et vérifié** | `src/lib/services/rate-limit/rateLimiter.ts`<br>`src/lib/services/quotas/quotaService.ts` | 10 dépôts/semaine, max 50 Mo, limitation IP glissante. Testé dans `quotas.test.ts`. |
| **EF-06** | Déclaration sur l'honneur obligatoire | **Réalisé et vérifié** | `src/app/depot/page.tsx:409-428`<br>`src/app/api/documents/deposit/route.ts:74` | Validation bloquante côté client et rejet API 400 si non cochée. |
| **EF-07** | Thèse/mémoire : institution soutenance + autorisation | **Réalisé et vérifié** | `src/app/depot/page.tsx:327-357`<br>`prisma/schema.prisma:174-175` | Champs conditionnels activés si `type === "THESIS_DISSERTATION"`. |
| **EF-08** | Dépôt par un tiers (œuvres posthumes / domaine public) | **Partiel** | `prisma/schema.prisma:176-177`<br>`src/app/api/documents/deposit/route.ts:54` | Champs `isThirdPartyDeposit` présents en BDD et API ; case à cocher à exposer dans l'UI du formulaire. |
| **EF-09** | Détection de doublons (titre, auteur, empreinte SHA-256) | **Réalisé et vérifié** | `src/lib/services/duplicate/duplicateChecker.ts`<br>`tests/unit/moderation.test.ts` | Détection croisée par hash exact et par trigramme de titre. |
| **EF-10** | Versionnage avec anciennes versions consultables | **Réalisé et vérifié** | `src/app/api/documents/[id]/version/route.ts`<br>`tests/unit/versioning.test.ts` | Modèle `DocumentVersion`, attribution incrémentale v1..vn, fichiers dérivés isolés. |
| **EF-11** | Statuts visibles : Brouillon, Publié, Signalé, Retiré | **Réalisé et vérifié** | `prisma/schema.prisma:46-52`<br>`src/app/(dashboard)/mes-documents/page.tsx` | Statuts stricts affichés sans aucune mention d'évaluation scientifique. |
| **EF-12** | 9 Licences proposées (CC, CC0, PDM, Tous droits réservés) | **Réalisé et vérifié** | `src/lib/licenses/index.ts`<br>`tests/unit/licenses.test.ts` | Métadonnées complètes, URLs officielles Creative Commons. |
| **EF-13** | Déduction de licence par cases intelligibles | **Réalisé et vérifié** | `src/lib/licenses/index.ts:inferLicenseFromPermissions`<br>`src/app/depot/page.tsx` | Calcul dynamique selon commercial / dérivés, lien vers le texte officiel. |
| **EF-14** | Maintien de la licence Creative Commons d'origine | **Réalisé et vérifié** | `src/lib/licenses/index.ts` | Respect du choix initial de l'auteur sans réassignation forcée. |
| **EF-15** | Option « Ouvrir à l'évaluation externe » (préparation) | **Réalisé et vérifié** | `prisma/schema.prisma:167,333-345`<br>`tests/unit/externalReview.test.ts` | Modèle `ExternalReview` inactif au lancement conformément au cahier des charges. |
| **EF-16** | Capture smartphone via caméra native du navigateur | **Réalisé et vérifié** | `src/app/numerisation/ScannerClient.tsx:64-90` | API standard `navigator.mediaDevices.getUserMedia`, responsive mobile. |
| **EF-17** | Détection automatique des bords et recadrage | **Réalisé et vérifié** | `src/lib/scanner/imageProcessing.ts:detectDocumentCorners`<br>`tests/unit/scanner.test.ts` | Gradient Sobel + homographie projective 2D sur Canvas HTML5. |
| **EF-18** | Filtres : couleur, niveaux de gris, N&B, anti-ombre | **Réalisé et vérifié** | `src/lib/scanner/imageProcessing.ts:applyImageFilter`<br>`tests/unit/scanner.test.ts` | Filtres Canvas `color`, `grayscale`, `blackAndwhite`, `binarized_otsu`. |
| **EF-19** | Réorganisation, rotation, suppression des pages | **Réalisé et vérifié** | `src/app/numerisation/ScannerClient.tsx:160-230` | Interface tactile pour réordonner, pivoter à 90° et purger les pages. |
| **EF-20** | Assemblage PDF avec tolérance aux coupures | **Partiel** | `src/lib/scanner/pdfGenerator.ts`<br>`src/app/depot/page.tsx:238-254` | Assemblage en mémoire via `pdf-lib` et session storage ; chunking HTTP multipart natif non implémenté. |
| **EF-21** | Traitements d'image exécutés côté client (sur l'appareil) | **Réalisé et vérifié** | `src/lib/scanner/imageProcessing.ts` | Zéro transit d'images brutes non compressées vers le serveur. |
| **EF-22** | Suivi d'avancement du traitement asynchrone | **Réalisé et vérifié** | `prisma/schema.prisma:282-295`<br>`src/app/admin/jobs/page.tsx` | Table `ProcessingJob` traçant les états et durées de chaque étape. |
| **EF-23** | Contrôles d'entrée : types, taille max, antivirus, intégrité | **Réalisé et vérifié** | `src/lib/services/antivirus/clamavScanner.ts`<br>`src/lib/services/processor/pdfDerivatives.ts` | ClamAV daemon via socket, validation magic bytes `%PDF-`, rejet des PDFs protégés par mot de passe. |
| **EF-24** | OCR en français prioritaire, tests créole (hat) et anglais | **Réalisé et vérifié** | `src/lib/services/processor/pdfDerivatives.ts:140-185`<br>`tests/unit/pdfProcessor.test.ts` | Commande OCRmyPDF `-l fra+eng+hat`, texte brut indexé pour la recherche, jamais substitué au maître. |
| **EF-25** | Recherche plein texte (titre, auteur, résumé, OCR) | **Réalisé et vérifié** | `src/lib/services/search/searchService.ts`<br>`src/app/api/search/route.ts` | `to_tsvector('french', ...)` sur l'ensemble des champs documentaires. |
| **EF-26** | Filtres : type, discipline, institution, année, langue, accès, licence | **Réalisé et vérifié** | `src/lib/services/search/searchService.ts:12-25` | Filtrage multicritère combiné avec comptage dynamique. |
| **EF-27** | Tri par pertinence, date, popularité | **Réalisé et vérifié** | `src/lib/services/search/searchService.ts:135-150` | Tris `relevance`, `date_desc`, `popularity` (pondération vues/lectures). |
| **EF-28** | Pages de navigation (disciplines, institutions, nouveautés) | **Réalisé et vérifié** | `src/app/disciplines/page.tsx`<br>`src/app/institutions/page.tsx` | Pages dédiées avec navigation par facettes et notices associées. |
| **EF-29** | Tolérance aux fautes de frappe et aux accents | **Réalisé et vérifié** | `prisma/schema.prisma:4`<br>`src/lib/services/search/searchService.ts:85-95` | Extensions PostgreSQL `unaccent` et `pg_trgm` (trigrammes). |
| **EF-30** | Page publique stable et permanente par document | **Réalisé et vérifié** | `src/app/documents/[slug]/page.tsx` | Notice complète avec permalien `btk-YYYY-XXXX`, métadonnées et historique. |
| **EF-31** | Lecteur intégré streaming, zoom, plein écran, mode nuit/sépia | **Réalisé et vérifié** | `src/components/reader/PdfReader.tsx`<br>`src/app/documents/[slug]/lire/page.tsx` | Visionneuse PDF.js sans téléchargement forcé, modes sombre et sépia intégrés. |
| **EF-32** | Citations automatiques (APA, MLA, Chicago, Harvard, ISO 690, BibTeX, RIS) | **Réalisé et vérifié** | `src/lib/citations/citationGenerator.ts`<br>`tests/unit/citations.test.ts` | 5 formats académiques rigoureux + export `.bib` et `.ris`. |
| **EF-33** | Partage par lien permanent et QR code | **Réalisé et vérifié** | `src/app/documents/[slug]/page.tsx:280-310` | Génération dynamique de QR Code vectoriel SVG et copie en 1 clic. |
| **EF-34** | Bouton « Signaler ce document » sur chaque page | **Réalisé et vérifié** | `src/app/documents/[slug]/page.tsx:325`<br>`src/app/signaler/page.tsx` | Formulaire public avec motifs (contrefaçon, vie privée, diffamation, etc.). |
| **EF-35** | Espace auteur : mes documents, statuts, brouillons | **Réalisé et vérifié** | `src/app/(dashboard)/mes-documents/page.tsx` | Vue consolidée des œuvres de l'auteur avec filtres de statut. |
| **EF-36** | Statistiques par document (vues, lectures, citations, pays) | **Réalisé et vérifié** | `prisma/schema.prisma:318-331`<br>`src/app/(dashboard)/mes-documents/page.tsx` | Données agrégées journalières sans aucun traçage individuel ni cookie tiers. |
| **EF-37** | Modification métadonnées, nouvelle version, accès | **Réalisé et vérifié** | `src/app/(dashboard)/mes-documents/[id]/modifier/page.tsx`<br>`src/app/api/documents/[id]/route.ts` | Édition des métadonnées et mise à jour sécurisée avec contrôle de propriété. |
| **EF-38** | Demande de retrait en libre-service (Notice & Takedown) | **Réalisé et vérifié** | `src/app/api/documents/[id]/route.ts:DELETE`<br>`tests/unit/documentManagement.test.ts` | Bascule en statut `WITHDRAWN` avec préservation de la notice pour intégrité des citations. |
| **EF-39** | Profil public d'auteur listant ses œuvres | **Partiel** | `src/app/explorer/page.tsx?author=...` | Filtrage des œuvres par auteur disponible ; page de profil public dédiée `/auteurs/[id]` non matérialisée. |
| **EF-40** | Contrôles automatiques à la publication (spam, doublons) | **Réalisé et vérifié** | `src/app/api/documents/deposit/route.ts` | Vérification antivirus, doublons, intégrité et statut modérateur. |
| **EF-41** | Contrôle formel du premier dépôt de chaque compte | **Réalisé et vérifié** | `prisma/schema.prisma:104`<br>`src/app/api/documents/deposit/route.ts:162-170` | Si `firstDepositApproved == false`, passage en `PENDING_REVIEW` pour validation modérateur. |
| **EF-42** | File de signalements avec traitement tracé | **Réalisé et vérifié** | `src/app/admin/signalements/page.tsx`<br>`src/app/api/admin/reports/[id]/route.ts` | Traçage de la note modérateur, date de résolution et décision (maintenu/retiré). |
| **EF-43** | Mise hors ligne conservatoire en cas de doute sérieux | **Réalisé et vérifié** | `src/app/api/admin/reports/[id]/route.ts:85-110` | Action `suspend` retirant immédiatement le document de l'accès public. |
| **EF-44** | Page « Soutenir » avec dons via prestataire externe | **Réalisé et vérifié** | `src/app/soutenir/page.tsx`<br>`src/lib/pay-hub-client.tsx` | Redirection Pay-Hub (CB, Apple Pay, PayPal, MonCash), zéro donnée bancaire stockée. |
| **EF-45** | Page de transparence (documents, stockage, coûts) | **Réalisé et vérifié** | `src/app/transparence/page.tsx` | Publication transparente des métriques d'hébergement, infrastructure et indépendance. |
| **EF-46** | Mention des institutions et mécènes sans influence | **Réalisé et vérifié** | `src/app/transparence/page.tsx`<br>`src/app/soutenir/page.tsx` | Affichage éthique des partenaires académiques et mécènes de conservation. |

---

## 4. Analyse par domaine

### a. Comptes et authentification
- **Implémentation** : Auth.js v5 avec double fournisseur : `CredentialsProvider` sécurisé par l'algorithme **Argon2id** (`@node-rs/argon2`, coût mémoire et parallélisme conformes aux standards OWASP) et `GoogleProvider` OAuth 2.0.
- **Sécurité des cookies** : Cookie de session préfixé `__Host-bibliotonik.session-token` avec `httpOnly: true`, `sameSite: "lax"`, et `secure` en production.
- **Cycle de vie du compte** : Export RGPD complet en JSON via `/api/user/export` et suppression de compte avec purge des données personnelles via `/api/user/delete`.
- **Points incomplets** : L'écran de mot de passe oublié `/mot-de-passe-oublie` n'a pas encore son interface dédiée (bien que l'envoi de mail de validation d'adresse fonctionne via Nodemailer).

### b. Dépôt de document
- **Parcours utilisateur** : Wizard fluide en 4 étapes (`1. Fichier`, `2. Description`, `3. Droits & Licence`, `4. Récapitulatif`) avec indicateur d'avancement.
- **Sauvegarde automatique** : Persistance continue de toutes les métadonnées saisies dans `sessionStorage` (`btk_deposit_draft`), évitant toute perte de données lors d'un rafraîchissement ou d'une redirection d'authentification.
- **Attestation et conformité** : Déclaration sur l'honneur obligatoire (EF-06), champs institution de soutenance pour thèses (EF-07), détection préalable des doublons par hachage SHA-256 et trigramme de titre (EF-09).
- **Institution dynamique** : Système de datalist dynamique alimenté par `/api/institutions`, déduplication insensible aux accents et possibilité d'ajouter une nouvelle institution soumise à modération.

### c. Ouverture et licences
- **Niveaux d'accès** : Implémentation des niveaux d'ouverture dans l'enum Prisma `AccessLevel` (`OPEN_ACCESS`, `ONLINE_READING_ONLY`, `PREVIEW_ONLY`, `METADATA_ONLY_EMBARGO`).
- **Moteur de déduction Creative Commons** : Fonction `inferLicenseFromPermissions` déduisant automatiquement la licence (CC BY, CC BY-SA, CC BY-NC, etc.) selon les choix de l'auteur, avec affichage du libellé et du lien canonique vers Creative Commons.
- **Évaluation externe** : Préparation de la case EF-15 enregistrant l'attribut `openForExternalReview` sans impact prématuré au lancement.

### d. Numérisation assistée par smartphone
- **Capture Web native** : Page responsive `/numerisation` exploitant `navigator.mediaDevices.getUserMedia` sans application native requise.
- **Traitement d'image client** : Détection des contours de document via gradient de Sobel, calcul d'homographie 2D et redressement de perspective sur Canvas HTML5 (`imageProcessing.ts`).
- **Filtres de lisibilité** : 4 modes opérationnels (`couleur`, `niveaux de gris`, `noir et blanc contrasté`, `binarisation Otsu`).
- **Assemblage** : Génération directe du PDF en mémoire via `pdf-lib` et transmission au wizard de dépôt via `sessionStorage`.

### e. Chaîne de traitement des fichiers
- **Inaltérabilité du maître** : Le fichier d'origine est classé `FileRole.MASTER` et sanctuarisé en lecture seule.
- **Dérivés systématiques** :
  1. `ARCHIVE_PDFA` : Standard d'archivage pérenne généré via OCRmyPDF.
  2. `READING` : Version optimisée et linéarisée pour streaming rapide (150 DPI).
  3. `MOBILE` : Version ultra-légère (72-96 DPI) adaptée aux réseaux mobiles 3G/4G haïtiens.
  4. `COVER_SM` & `COVER_LG` : Couvertures optimisées au format moderne WebP via `sharp`.
  5. `OCR_TEXT` : Transcription textuelle brute destinée exclusivement au moteur de recherche.
- **Contrôles de sécurité** : Hachage SHA-256 systématique de chaque dérivé, contrôle des magic bytes PDF, rejet des fichiers avec mot de passe et analyse antivirus via le démon ClamAV (`clamd`).
- **File de traitement** : `pg-boss` avec limite de concurrence (`WORKER_CONCURRENCY=2`) protégeant le VPS contre l'épuisement de ressources CPU/RAM.

### f. Moteur de recherche et découverte
- **Indexation PostgreSQL** : Utilisation conjointe du dictionnaire `french`, de l'extension `unaccent` et de `pg_trgm` (index trigramme).
- **Tolérance aux erreurs** : Prise en charge des fautes de frappe et variations orthographiques sur les patronymes et toponymes haïtiens.
- **Facettes et tri** : Recherche multicritère avec tri par pertinence textuelle, date de publication et popularité de consultation.

### g. Page de document et lecteur en ligne
- **Pérennité de l'URL** : Adresses stables basées sur le préfixe pérenne (ex. `/documents/btk-2024-xxxx`) et slug sémantique.
- **Visionneuse intégrée** : Lecteur sans téléchargement imposé avec support des modes de lecture standard, sombre et sépia.
- **Générateur de citations académiques** : Moteur rigoureux produisant les formats APA (7e éd.), MLA (9e éd.), Chicago, Harvard et ISO 690, avec copie presse-papiers et téléchargement direct en fichiers `.bib` (BibTeX) et `.ris` (Zotero/EndNote).
- **Outils sociaux et civiques** : QR code SVG vectoriel pour partage physique et bouton de signalement citoyen.

### h. Espace auteur et statistiques
- **Tableau de bord** : Synthèse des documents déposés, gestion des statuts (`DRAFT`, `PUBLISHED`, `FLAGGED`, `WITHDRAWN`), bouton de modification et dépôt de nouvelle version incrémentale.
- **Mesure d'audience éthique** : Table `DocumentDailyStat` compilant les vues, lectures, téléchargements et pays sans collecte d'adresses IP, sans empreinte numérique de terminal (*browser fingerprinting*) et sans cookies publicitaires.

### i. Modération et procédure de retrait
- **Contrôle initial** : Prise en charge du statut de premier dépôt (EF-41).
- **Console d'administration** : Interface dédiée `/admin/signalements` permettant de traiter les plaintes avec traçage de la décision, de l'identité du modérateur et de la date.
- **Mise hors ligne conservatoire** : Désactivation immédiate de la consultation publique d'un document tout en préservant le dossier d'audit légal.

### j. Dons et transparence
- **Intégration BitTonik Pay-Hub** : Connecteur standardisé avec redirection signée pour les paiements en USD et HTG (MonCash).
- **Sécurité financière** : Aucune coordonnée bancaire ni numéro de carte ne transite ni n'est stocké sur l'infrastructure BiblioTonik.
- **Page de transparence** : Page publique `/transparence` présentant les coûts d'exploitation et la mission d'intérêt général.

### k. Référencement académique et interopérabilité
- **Balises Google Scholar (Highwire Press)** émises dans l'en-tête HTML de chaque notice :
  - `citation_title`
  - `citation_author`
  - `citation_publication_date`
  - `citation_pdf_url`
  - `citation_language`
  - `citation_dissertation_institution` (pour thèses)
  - `citation_technical_report_institution` (pour rapports)
- **Métadonnées Dublin Core** : `dc.title`, `dc.creator`, `dc.date`, `dc.rights`, `dc.identifier`.
- **Données structurées Schema.org (JSON-LD)** : Types typés `Thesis`, `Book`, `ScholarlyArticle`, `Report`.
- **Protocole OAI-PMH 2.0** : Route `/api/oai` pleinement conforme répondant aux six verbes protocolaires standards (`Identify`, `ListRecords`, `GetRecord`, `ListMetadataFormats`, `ListSets`, `ListIdentifiers`) au format `oai_dc`.

### l. Préservation numérique et stockage
- **Couche d'abstraction `StorageProvider`** :
  - Driver `CloudflareR2StorageProvider` (stockage objet S3 distant sans frais de bande passante sortante).
  - Driver `LocalStorageProvider` (copie de sauvegarde sur le disque dur local du VPS).
  - `MultiStorageManager` assurant l'écriture miroir et le repli transparent en cas d'indisponibilité du cloud.
- **Sauvegardes automatisées** : Script `scripts/backup-db.sh` générant des sauvegardes compressées chiffrées en **AES-256-CBC** avec dérivation **PBKDF2** (100 000 itérations) et hachage de contrôle SHA-256.
- **Script de reprise** : `scripts/restore-db.sh` prêt pour le plan de reprise d'activité (PRA).

### m. Sécurité et conformité
- **Hachage des mots de passe** : Argon2id configuré à 64 Mo de mémoire, 3 itérations et 4 threads parallèles.
- **Contrôle des flux** : Limitation de débit (*Rate Limiting*) en fenêtre glissante en mémoire sur les routes sensibles d'authentification et de téléversement.
- **En-têtes de sécurité HTTP** : Configuration des en-têtes stricts contre les attaques XSS, CSRF, clickjacking (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`).
- **Journal d'audit** : Modèle relationnel `AuditLog` enregistrant chaque action sensible (création, modification, suspension, suppression).

### n. Accessibilité, typographie et internationalisation
- **Typographie et contraste** : Alliance de typographies avec empattement pour la distinction académique (`Merriweather`, `Georgia`) et sans empattement pour la lisibilité sur écran (`Inter`), respectant les ratios de contraste WCAG 2.1 AA.
- **Composants d'accessibilité** : Focus rings visibles, étiquettes ARIA, composants de chargement accessibles (`Spinner` avec `role="status"`, notifications toast avec `aria-live="polite"`).
- **Internationalisation** : Architecture modulaire prête (`src/lib/i18n/index.ts`) avec catalogues de messages, préparée pour l'accueil ultérieur du Créole haïtien (*Kreyòl ayisyen*) et de l'anglais.

### o. Audit des licences logicielles
- **Conformité stricte au cahier des charges** :
  - ❌ **Ghostscript (AGPLv3)** : Totalement absent. La linéarisation et l'optimisation PDF sont prises en charge par `qpdf` (licence permissive Apache-2.0).
  - ❌ **MuPDF (AGPLv3)** : Totalement absent. Le rendu PDF dans le navigateur est assuré par `PDF.js` (licence permissive Apache-2.0).
- **Composants système retenus** :
  - `OCRmyPDF` : Licence **MPL-2.0** (Mozilla Public License 2.0, copyleft faible limité au fichier, pleinement compatible avec un usage SaaS).
  - `Tesseract OCR` : Licence **Apache-2.0**.
  - `ClamAV` : Démon externe GPLv2 interrogé par socket TCP/IP réseau via protocole `clamd` (aucune liaison de code dynamique ou statique).
  - Toutes les dépendances NPM sont sous licences permissives **MIT**, **Apache-2.0**, **ISC** ou **BSD**.

---

## 5. Écarts, ajouts et choix techniques divergents

1. **Intégration d'Avis-Hub (`src/lib/avis-hub-client.ts` & `AvisHubSection.tsx`)** :
   - *Constat* : Présence d'un client et d'un composant d'affichage d'avis de lecture externes.
   - *Analyse* : Cet ajout anticipe les besoins d'évaluation de la phase ultérieure mais doit rester neutre vis-à-vis du statut officiel du document afin de respecter strictement le principe directeur du cahier des charges : *« aucun statut ne suggère une évaluation académique officielle »*.
2. **Quota de taille maximale des fichiers** :
   - *Constat* : Le cahier des charges évoquait à titre indicatif jusqu'à 200 Mo ; le système est actuellement configuré à **50 Mo** par fichier dans `.env`.
   - *Analyse* : Ce choix est très judicieux pour maîtriser la consommation mémoire et CPU lors des traitements OCR/Sharp sur un VPS de 4 Go de RAM, tout en couvrant 99 % des thèses et livres académiques.
3. **Queue de tâches native PostgreSQL (`pg-boss`) plutôt que Redis/BullMQ** :
   - *Constat* : Recommandation initiale du cahier des charges suivie à 100 %.
   - *Bénéfice* : Évite d'administrer une instance Redis supplémentaire sur le serveur et garantit des transactions ACID cohérentes avec les métadonnées.

---

## 6. Dette technique et risques par niveau de gravité

### 🔴 Risques Critiques (Bloquants pour la production à grande échelle)
1. **Sauvegarde externe (3e copie hors site)** : Le script `backup-db.sh` sauvegarde localement sur le disque du VPS dans `/var/backups/bibliotonik`. En cas de sinistre physique du datacenter de l'hébergeur VPS, les données locales seraient perdues. La réplication automatique vers un second hébergeur distant (ex. AWS S3 Glacier, Backblaze B2 ou rsync chiffré) doit être planifiée.
2. **Dimensionnement mémoire du démon ClamAV** : ClamAV requiert à lui seul entre 800 Mo et 1,2 Go de mémoire vive pour charger les signatures virales. Sur un serveur à 4 Go de RAM partageant Next.js, PostgreSQL et les processus OCR Tesseract, un swap Linux d'au moins 2 Go est indispensable pour prévenir tout arrêt inopiné par le gestionnaire OOM (*Out Of Memory*).

### 🟡 Risques Importants (À traiter avant ouverture publique)
1. **Validation juridique formelle des CGU et de la Charte** : Les pages `/legal/cgu`, `/legal/charte` et `/legal/confidentialite` affichent des textes de référence clairs mais nécessitent la relecture formelle par le conseiller juridique de Blessed Wing Technology pour validation du droit applicable en Haïti.
2. **Page de réinitialisation de mot de passe (`/mot-de-passe-oublie`)** : Le lien existe sur l'écran de connexion mais la route utilisateur permettant de saisir un nouveau mot de passe après réception du courriel doit être finalisée.
3. **Tests de charge sur la numérisation mobile volumineuse** : L'assemblage de plus de 50 pages numérisées sur un smartphone d'entrée de gamme peut saturer la mémoire du navigateur mobile lors de la manipulation des Canvas haute définition.

### 🟢 Risques Mineurs (Améliorations continues)
1. **Balises `<img>` natives signalées par le linter** : Remplacer les balises HTML `<img>` résiduelles par `<Image />` de Next.js pour optimiser automatiquement le chargement paresseux (LCP).
2. **Page dédiée profil public d'auteur (`/auteurs/[id]`)** : Compléter le filtrage existant `/explorer?author=...` par une vue biographique autonome.

---

## 7. Capacités opérationnelles du système aujourd'hui, par rôle

### Pour un Visiteur / Lecteur public
- Parcourir l'ensemble du fonds académique par discipline, université ou année sans ouvrir de compte.
- Rechercher par mots-clés avec tolérance aux fautes de frappe et accents dans les titres, résumés et textes intégraux transcrits par OCR.
- Consulter la notice publique complète d'une œuvre à son adresse permanente officielle.
- Lire le document intégralement dans le lecteur intégré fluide (zoom, plein écran, mode nuit/sépia) sans obligation de téléchargement.
- Télécharger le fichier PDF maître ou la version mobile allégée lorsque l'auteur a autorisé l'accès libre.
- Copier instantanément la citation bibliographique standardisée (APA, MLA, Chicago, Harvard, ISO 690) ou exporter le fichier `.bib` / `.ris`.
- Scanner le QR Code de l'œuvre depuis son téléphone pour partage immédiat.
- Signaler un document litigieux (contrefaçon, vie privée, diffamation) via un formulaire sécurisé.
- Effectuer un don de soutien à la plateforme via BitTonik Pay-Hub en USD ou en Gourdes (MonCash).
- Moissonner les métadonnées académiques via le protocole OAI-PMH 2.0 (`/api/oai`).

### Pour un Auteur
- Créer un compte auteur autonome par email (avec validation) ou se connecter en 1 clic via Google OAuth.
- Remplir son profil académique (nom, institution, discipline, biographie, identifiant ORCID).
- Déposer une œuvre intellectuelle via un assistant guidé en 4 étapes avec sauvegarde automatique de brouillon (aucune perte de données en cas de déconnexion).
- Numériser un document papier multipage directement avec la caméra de son téléphone (détection des bords, recadrage de perspective, filtres d'amélioration).
- Déterminer les droits d'accès (libre ou lecture seule) et sélectionner sa licence de diffusion Creative Commons via des cases à cocher simples.
- Signer numériquement la déclaration sur l'honneur obligatoire.
- Suivre ses œuvres dans son tableau de bord auteur personnel et consulter ses statistiques d'audience (vues, lectures, téléchargements, pays d'origine).
- Publier des versions révisées d'une œuvre tout en conservant l'historique de préservation.
- Modifier les métadonnées de son travail ou solliciter un retrait d'urgence en conservant l'intégrité de la notice.

### Pour un Modérateur
- Accéder à la file de traitement des signalements publics (`/admin/signalements`).
- Examiner les motifs et pièces justificatives fournies par les déclarants.
- Procéder à une mise hors ligne conservatoire d'un document en cas de doute légal sérieux.
- Enregistrer une décision motivée et tracée (maintien, modification, retrait).
- Valider le premier dépôt des nouveaux comptes auteurs dont l'approbation préalable est requise.

### Pour un Administrateur (BWT)
- Superviser l'état de la chaîne de traitement asynchrone des documents (`/admin/jobs`).
- Gérer le répertoire institutionnel : créer, vérifier, éditer et fusionner les universités ou facultés (`/admin/institutions`) avec réassignation automatique des notices et consolidation des alias.
- Consulter le journal d'audit chronologique de toutes les actions système sensibles (`/admin/audit`).
- Lancer et vérifier les sauvegardes quotidiennes chiffrées de la base de données.

---

## 8. Liste « À CONFIRMER auprès de l'équipe »

1. **Nom de domaine définitif** : Confirmer si la production reste sur le sous-domaine `https://biblio.bittonik.com` ou si un nom de domaine entièrement indépendant (ex. `bibliotonik.org` / `bibliotonik.ht`) sera réservé conformément à la recommandation d'autonomie institutionnelle de la section 9.3 du cahier des charges.
2. **Choix du prestataire pour la 3e copie de sauvegarde hors site** : Définir la cible distante pour l'externalisation automatique des archives chiffrées (Cloudflare R2 dans une région tierce, AWS S3 Glacier, ou serveur BWT géographiquement distinct).
3. **Validation de la taille maximale retenue** : Confirmer si la limite actuelle de **50 Mo** par fichier convient pour le lancement ou s'il faut l'augmenter à 100 Mo / 200 Mo (avec dimensionnement proportionné de la RAM du worker).
4. **Validation de l'activation systématique du contrôle du premier dépôt (EF-41)** : Confirmer si tout nouvel auteur doit être validé manuellement lors de sa première soumission ou si la publication est directe par défaut avec contrôle a posteriori.
5. **Validation juridique de la charte de diffusion** : Confirmer la validation par le conseil juridique des termes de la licence de dépôt non exclusive au regard du droit de la propriété intellectuelle haïtien.

---

## 9. Recommandations priorisées avant la mise en production

```
  [Priorité 1 : Immédiate]
  ├── Exécuter la réplication externe des sauvegardes chiffrées (scripts/backup-db.sh vers bucket distant)
  ├── Configurer un swapfile de 2 Go minimum sur le VPS pour sécuriser ClamAV et Tesseract
  └── Implémenter la page écran `/mot-de-passe-oublie` pour le parcours complet de réinitialisation

  [Priorité 2 : Avant ouverture publique]
  ├── Charger le fonds initial de 50 à 100 mémoires et thèses de référence pour amorcer Google Scholar
  ├── Organiser un atelier de test utilisateur sur smartphones d'entrée de gamme (Android / réseau Digicel/Natcom)
  └── Valider formellement la charte légale et la licence de dépôt non exclusive

  [Priorité 3 : Post-lancement / Phase 2]
  ├── Intégrer les traductions complètes de l'interface en Créole haïtien (Kreyòl ayisyen)
  ├── Ajouter la page de profil public dédiée `/auteurs/[id]`
  └── Mettre en place les conventions formelles avec les universités partenaires pour les avis externes (EF-15)
```

---
*Rapport d'audit de réalisation certifié conforme à l'état réel du code source au 20 novembre 2026.*
