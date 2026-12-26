export type LicenseCode =
  | "CC_BY"
  | "CC_BY_SA"
  | "CC_BY_NC"
  | "CC_BY_NC_SA"
  | "CC_BY_ND"
  | "CC_BY_NC_ND"
  | "CC0"
  | "PUBLIC_DOMAIN_MARK"
  | "ALL_RIGHTS_RESERVED";

export interface LicenseMetadata {
  code: LicenseCode;
  name: string;
  url: string;
  description: string;
  isCommercialAllowed: boolean;
  isDerivativesAllowed: boolean | "share_alike";
  isOpenAccess: boolean;
}

export const LICENSES_REGISTRY: Record<LicenseCode, LicenseMetadata> = {
  CC_BY: {
    code: "CC_BY",
    name: "Creative Commons Attribution 4.0 International (CC BY 4.0)",
    url: "https://creativecommons.org/licenses/by/4.0/",
    description:
      "Permet de partager et adapter l'œuvre librement, y compris commercialement, sous réserve de citer l'auteur.",
    isCommercialAllowed: true,
    isDerivativesAllowed: true,
    isOpenAccess: true,
  },
  CC_BY_SA: {
    code: "CC_BY_SA",
    name: "Creative Commons Attribution - Partage dans les Mêmes Conditions 4.0 (CC BY-SA 4.0)",
    url: "https://creativecommons.org/licenses/by-sa/4.0/",
    description:
      "Permet de partager et adapter l'œuvre librement, à condition de diffuser les adaptations sous la même licence et de citer l'auteur.",
    isCommercialAllowed: true,
    isDerivativesAllowed: "share_alike",
    isOpenAccess: true,
  },
  CC_BY_NC: {
    code: "CC_BY_NC",
    name: "Creative Commons Attribution - Pas d'Utilisation Commerciale 4.0 (CC BY-NC 4.0)",
    url: "https://creativecommons.org/licenses/by-nc/4.0/",
    description:
      "Permet de partager et adapter l'œuvre à des fins non commerciales uniquement.",
    isCommercialAllowed: false,
    isDerivativesAllowed: true,
    isOpenAccess: true,
  },
  CC_BY_NC_SA: {
    code: "CC_BY_NC_SA",
    name: "Creative Commons Attribution - Pas d'Utilisation Commerciale - Partage dans les Mêmes Conditions 4.0 (CC BY-NC-SA 4.0)",
    url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    description:
      "Permet de partager et adapter sans usage commercial, avec partage à l'identique.",
    isCommercialAllowed: false,
    isDerivativesAllowed: "share_alike",
    isOpenAccess: true,
  },
  CC_BY_ND: {
    code: "CC_BY_ND",
    name: "Creative Commons Attribution - Pas de Modification 4.0 (CC BY-ND 4.0)",
    url: "https://creativecommons.org/licenses/by-nd/4.0/",
    description:
      "Permet de partager l'œuvre, y compris commercialement, mais sans la modifier.",
    isCommercialAllowed: true,
    isDerivativesAllowed: false,
    isOpenAccess: true,
  },
  CC_BY_NC_ND: {
    code: "CC_BY_NC_ND",
    name: "Creative Commons Attribution - Pas d'Utilisation Commerciale - Pas de Modification 4.0 (CC BY-NC-ND 4.0)",
    url: "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    description:
      "Permet de télécharger et partager l'œuvre sans usage commercial ni modification.",
    isCommercialAllowed: false,
    isDerivativesAllowed: false,
    isOpenAccess: true,
  },
  CC0: {
    code: "CC0",
    name: "Creative Commons Zero - Transfert dans le Domaine Public (CC0 1.0)",
    url: "https://creativecommons.org/publicdomain/zero/1.0/",
    description:
      "Renoncement total à l'ensemble des droits patrimoniaux dans la limite de la loi.",
    isCommercialAllowed: true,
    isDerivativesAllowed: true,
    isOpenAccess: true,
  },
  PUBLIC_DOMAIN_MARK: {
    code: "PUBLIC_DOMAIN_MARK",
    name: "Marque du Domaine Public 1.0 (Public Domain Mark)",
    url: "https://creativecommons.org/publicdomain/mark/1.0/",
    description:
      "Cette œuvre a été identifiée comme libre de toute restriction connue de droits d'auteur.",
    isCommercialAllowed: true,
    isDerivativesAllowed: true,
    isOpenAccess: true,
  },
  ALL_RIGHTS_RESERVED: {
    code: "ALL_RIGHTS_RESERVED",
    name: "Tous droits réservés (Diffusion sur BiblioTonik autorisée)",
    url: `${process.env.NEXT_PUBLIC_APP_URL || "https://biblio.bittonik.com"}/legal/licences#tous-droits-reserves`,
    description:
      "L'auteur conserve l'ensemble de ses droits d'auteur et autorise la consultation sur BiblioTonik.",
    isCommercialAllowed: false,
    isDerivativesAllowed: false,
    isOpenAccess: false,
  },
};

export function getLicenseDetails(code: LicenseCode): LicenseMetadata {
  return LICENSES_REGISTRY[code] || LICENSES_REGISTRY.CC_BY;
}

export interface LicenseDeductionInput {
  allowCommercial: boolean;
  derivatives: "yes" | "no" | "share_alike";
}

/**
 * Deduce corresponding Creative Commons license from simple non-legal checkboxes (EF-13).
 */
export function inferLicenseFromPermissions(
  input: LicenseDeductionInput,
): LicenseCode {
  const { allowCommercial, derivatives } = input;

  if (allowCommercial) {
    if (derivatives === "yes") return "CC_BY";
    if (derivatives === "share_alike") return "CC_BY_SA";
    return "CC_BY_ND";
  } else {
    if (derivatives === "yes") return "CC_BY_NC";
    if (derivatives === "share_alike") return "CC_BY_NC_SA";
    return "CC_BY_NC_ND";
  }
}
