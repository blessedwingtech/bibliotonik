import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com";

  const content = `# BiblioTonik

> Dépôt numérique indépendant, ouvert et gratuit de préservation et de diffusion des écrits intellectuels, thèses, mémoires, livres, rapports et archives historiques (porté par Blessed Wing Technology).

- Site officiel : ${baseUrl}
- Catalogue & exploration : ${baseUrl}/explorer
- Recherche plein texte : ${baseUrl}/recherche
- Disciplines : ${baseUrl}/disciplines
- Universités & institutions : ${baseUrl}/institutions
- Numérisation mobile : ${baseUrl}/numerisation
- FAQ : ${baseUrl}/faq
- Transparence : ${baseUrl}/transparence
- Soutenir la plateforme : ${baseUrl}/soutenir

## Fonctionnalités et conditions publiques
- Dépôt gratuit de documents académiques et patrimoniaux au format PDF (jusqu'à 50 Mo par défaut, 10 dépôts/semaine, 2 Go par compte auteur).
- Attribution d'un identifiant pérenne (btk-AAAA-...) et génération de citations académiques (APA, MLA, Chicago, Harvard, ISO 690, BibTeX, RIS).
- Niveaux d'ouverture au choix de l'auteur : accès libre (lecture + téléchargement), lecture en ligne seule, aperçu ou embargo/notice seule.
- Licences prises en charge : Creative Commons (CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA, CC BY-ND, CC BY-NC-ND), CC0, Domaine public (PDM) et Tous droits réservés.
- Moissonnage bibliographique standard OAI-PMH (oai_dc) : ${baseUrl}/api/oai?verb=Identify
- Dons volontaires et financement participatif traités via BitTonik Pay-Hub (https://pay.bittonik.com), sans stockage de données bancaires sur BiblioTonik.

## Cadre et gouvernance
- Charte de diffusion libre : ${baseUrl}/legal/charte
- Licences : ${baseUrl}/legal/licences
- Conditions d'utilisation : ${baseUrl}/legal/cgu
- Confidentialité : ${baseUrl}/legal/confidentialite
- Mentions légales : ${baseUrl}/legal/mentions-legales

## Écosystème Blessed Wing Technology / BitTonik
- Portail BitTonik : https://bittonik.com
- Fondateur (Louis Bentzky) : https://bittonik.com/fondateur/ et https://bentz.bittonik.com
- Services de l'écosystème : https://shop.bittonik.com (e-commerce), https://press.bittonik.com (média), https://memo.bittonik.com (mémoire/savoir), https://pay.bittonik.com (paiements BitTonik Pay-Hub)
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
