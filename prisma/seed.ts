import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { generatePermanentIdentifier } from "../src/lib/identifiers";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Début de l'ensemencement de BiblioTonik (Seed Data)...");

  // 1. Create Default Users (Admin, Researcher, Student, Institution representative)
  const defaultPasswordHash = await hashPassword("Admin123456!");

  const admin = await prisma.user.upsert({
    where: { email: "admin@bittonik.com" },
    update: {},
    create: {
      email: "admin@bittonik.com",
      name: "Administrateur BiblioTonik",
      role: "ADMIN",
      hashedPassword: defaultPasswordHash,
      institution: "Blessed Wing Technology",
      discipline: "Génie Logiciel & Préservation Numérique",
    },
  });

  const authorUeh = await prisma.user.upsert({
    where: { email: "jean.dupont@ueh.edu.ht" },
    update: {},
    create: {
      email: "jean.dupont@ueh.edu.ht",
      name: "Dr. Jean-Baptiste Dupont",
      role: "AUTHOR",
      hashedPassword: defaultPasswordHash,
      institution: "Université d'État d'Haïti (FDS)",
      discipline: "Hydrogéologie & Géophysique",
      orcid: "0000-0002-1825-0097",
    },
  });

  const authorQuisqueya = await prisma.user.upsert({
    where: { email: "wideline.stfleur@quisqueya.edu.ht" },
    update: {},
    create: {
      email: "wideline.stfleur@quisqueya.edu.ht",
      name: "Dr. Wideline Saint-Fleur",
      role: "AUTHOR",
      hashedPassword: defaultPasswordHash,
      institution: "Université Quisqueya",
      discipline: "Génie Parasismique",
      orcid: "0000-0001-9843-2210",
    },
  });

  const authorAgronomie = await prisma.user.upsert({
    where: { email: "marc.lindor@ueh.edu.ht" },
    update: {},
    create: {
      email: "marc.lindor@ueh.edu.ht",
      name: "Agr. Marc-Antoine Lindor",
      role: "AUTHOR",
      hashedPassword: defaultPasswordHash,
      institution: "Faculté d'Agronomie et de Médecine Vétérinaire (FAMV)",
      discipline: "Agroécologie & Foresterie",
    },
  });

  console.log("✅ Utilisateurs créés ou mis à jour.");

  // 2. Create Institutions
  const institutionsData = [
    {
      name: "Université d'État d'Haïti (UEH)",
      acronym: "UEH",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["UEH", "Universite d'Etat d'Haiti", "Université d'Etat d'Haïti", "U.E.H."],
      rorId: "https://ror.org/03y674k29",
    },
    {
      name: "Université Quisqueya (UniQ)",
      acronym: "UniQ",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["UniQ", "Universite Quisqueya", "Université Quisqueya"],
      rorId: "https://ror.org/05k4g5s88",
    },
    {
      name: "Centre de Techniques de Planification et d'Économie Appliquée (CTPEA)",
      acronym: "CTPEA",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["CTPEA", "Centre de Techniques de Planification"],
    },
    {
      name: "Université Notre Dame d'Haïti (UNDH)",
      acronym: "UNDH",
      city: "Port-au-Prince / Cayes / Cap-Haïtien",
      country: "HT",
      isVerified: true,
      aliases: ["UNDH", "Universite Notre Dame d'Haiti"],
    },
    {
      name: "Archives Nationales d'Haïti (ANH)",
      acronym: "ANH",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["ANH", "Archives Nationales"],
    },
    {
      name: "Laboratoire National de Santé Publique (LNSP)",
      acronym: "LNSP",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["LNSP"],
    },
    {
      name: "Observatoire National de l'Environnement et de la Vulnérabilité",
      acronym: "ONEV",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["ONEV", "Observatoire de l'Environnement"],
    },
    {
      name: "Faculté des Sciences de Port-au-Prince (FDS-UEH)",
      acronym: "FDS-UEH",
      city: "Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["FDS", "FDS-UEH", "Faculté des Sciences"],
    },
    {
      name: "Faculté d'Agronomie et de Médecine Vétérinaire (FAMV)",
      acronym: "FAMV",
      city: "Damien, Port-au-Prince",
      country: "HT",
      isVerified: true,
      aliases: ["FAMV", "Faculté d'Agronomie"],
    },
  ];

  const institutionsMap: Record<string, string> = {};
  for (const inst of institutionsData) {
    const created = await prisma.institution.upsert({
      where: { name: inst.name },
      update: {
        acronym: inst.acronym,
        city: inst.city,
        isVerified: inst.isVerified,
        aliases: inst.aliases,
      },
      create: inst,
    });
    institutionsMap[inst.name] = created.id;
  }

  // 3. Create Key Academic Disciplines & Subjects
  const disciplines = [
    "Sciences de la Terre & Géologie",
    "Génie Civil & Parasismique",
    "Sciences Agronomiques & Écologie",
    "Histoire & Droit Constitutionnel",
    "Anthropologie & Sciences Sociales",
    "Santé Publique & Microbiologie",
    "Sciences Économiques & Développement",
    "Sciences du Langage & Linguistique",
    "Énergies Renouvelables & Physique Appliquée",
    "Pharmacologie & Chimie Naturelle",
  ];

  const subjectsMap: Record<string, string> = {};
  for (const disc of disciplines) {
    const s = await prisma.subject.upsert({
      where: { name: disc },
      update: {},
      create: { name: disc, isDiscipline: true },
    });
    subjectsMap[disc] = s.id;
  }

  // 4. Seed the 15 Authentic Haitian and Caribbean Intellectual Works
  const documentsSeed = [
    {
      title: "Modélisation de la dynamique hydrogéologique et de l'intrusion saline dans la plaine alluviale du Cul-de-Sac (Haïti)",
      slug: "modelisation-dynamique-hydrogeologique-plaine-cul-de-sac",
      type: "THESIS_DISSERTATION" as const,
      abstract: "Cette thèse doctorale présente la première étude de modélisation numérique tridimensionnelle des écoulements souterrains dans le complexe aquifère quaternaire de la plaine du Cul-de-Sac. L'analyse isotopique (18O, 2H, 3H) et géochimique met en lumière l'avancée du biseau salé sous l'effet du pompage intensif pour l'adduction urbaine de Port-au-Prince. Des préconisations d'exploitation soutenable et de recharge artificielle des nappes sont formulées.",
      language: "fra",
      publicationYear: 2024,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Faculté des Sciences de Port-au-Prince (FDS-UEH)"],
      institutionName: "Université d'État d'Haïti",
      defenseInstitution: "Faculté des Sciences (FDS-UEH)",
      ownerId: authorUeh.id,
      discipline: "Sciences de la Terre & Géologie",
      contributors: [
        { name: "Dr. Jean-Baptiste Dupont", role: "AUTHOR", orcid: "0000-0002-1825-0097", order: 1 },
        { name: "Prof. Marie Celian", role: "ADVISOR", order: 2 },
        { name: "Prof. Alix Civil", role: "ADVISOR", order: 3 },
      ],
      pageCount: 284,
      fileSize: 4892300,
    },
    {
      title: "Vulnérabilité sismique du bâti informel dans l'aire métropolitaine de Port-au-Prince : de la caractérisation géotechnique aux normes parasismiques adaptées",
      slug: "vulnerabilite-sismique-bati-informel-port-au-prince",
      type: "THESIS_DISSERTATION" as const,
      abstract: "L'habitat auto-construit sur les versants escarpés de Port-au-Prince présente une forte vulnérabilité aux secousses sismiques. Cette recherche combine caractérisation géotechnique in situ par essais de micro-tremblements (H/V) et modélisation par éléments finis des maçonneries chaînées artisanales haïtiennes afin de proposer un référentiel technique d'amélioration accessible aux artisans maçons locaux.",
      language: "fra",
      publicationYear: 2023,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Université Quisqueya (UniQ)"],
      institutionName: "Université Quisqueya",
      defenseInstitution: "Faculté des Sciences, de Génie et d'Architecture (FSGA)",
      ownerId: authorQuisqueya.id,
      discipline: "Génie Civil & Parasismique",
      contributors: [
        { name: "Dr. Wideline Saint-Fleur", role: "AUTHOR", orcid: "0000-0001-9843-2210", order: 1 },
        { name: "Prof. Jacky Lumarque", role: "ADVISOR", order: 2 },
      ],
      pageCount: 312,
      fileSize: 6420100,
    },
    {
      title: "Transition agroécologique et résilience des exploitations paysannes dans le département du Sud après le passage de l'ouragan Matthew",
      slug: "transition-agroecologique-resilience-paysanne-sud-matthew",
      type: "THESIS_DISSERTATION" as const,
      abstract: "Ce mémoire analyse les trajectoires d'adaptation et de régénération des agroforêts traditionnelles (jardins créoles) dans les communes de Camp-Perrin et de Maniche. L'étude démontre la supériorité de résilience des systèmes polycolturaux associant ignames, caféiers d'ombre et arbres fruitiers face aux vents cycloniques extrêmes.",
      language: "fra",
      publicationYear: 2022,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Faculté d'Agronomie et de Médecine Vétérinaire (FAMV)"],
      institutionName: "Université d'État d'Haïti",
      defenseInstitution: "Faculté d'Agronomie et de Médecine Vétérinaire",
      ownerId: authorAgronomie.id,
      discipline: "Sciences Agronomiques & Écologie",
      contributors: [
        { name: "Agr. Marc-Antoine Lindor", role: "AUTHOR", order: 1 },
        { name: "Prof. Damien Vernet", role: "ADVISOR", order: 2 },
      ],
      pageCount: 148,
      fileSize: 3124500,
    },
    {
      title: "Constitution Impériale d'Haïti du 20 mai 1805 (An II de l'Indépendance) — Texte authentique annoté",
      slug: "constitution-imperiale-haiti-1805-dessalines-texte-authentique",
      type: "HISTORICAL_ARCHIVE" as const,
      abstract: "Texte constitutionnel fondateur promulgué par Jean-Jacques Dessalines, Empereur Jacques Ier. Cette charte fondatrice consacre l'abolition définitive de l'esclavage, la proclamation de l'égalité raciale absolue sous l'appellation générique de 'Noirs', et l'interdiction de possession foncière aux puissances coloniales blanches.",
      language: "fra",
      publicationYear: 1805,
      accessLevel: "OPEN_ACCESS" as const,
      license: "PUBLIC_DOMAIN_MARK" as const,
      institutionId: institutionsMap["Archives Nationales d'Haïti (ANH)"],
      institutionName: "Archives Nationales d'Haïti",
      ownerId: admin.id,
      discipline: "Histoire & Droit Constitutionnel",
      contributors: [
        { name: "Jean-Jacques Dessalines", role: "AUTHOR", order: 1 },
        { name: "Juste Chanlatte", role: "EDITOR", order: 2 },
      ],
      pageCount: 24,
      fileSize: 840200,
    },
    {
      title: "De l'Égalité des Races Humaines (Anthropologie positive) — Édition critique numérique",
      slug: "de-legalite-des-races-humaines-antenor-firmin-edition-critique",
      type: "BOOK_ESSAY" as const,
      abstract: "Ouvrage séminal publié en 1885 par l'érudit et homme d'État haïtien Anténor Firmin en réfutation directe de l'Essai sur l'inégalité des races humaines d'Arthur de Gobineau. Firmin y pose les bases de l'anthropologie critique moderne, démontrant l'unité biologique et l'égale perfectibilité morale et intellectuelle de toute l'humanité.",
      language: "fra",
      publicationYear: 1885,
      accessLevel: "OPEN_ACCESS" as const,
      license: "PUBLIC_DOMAIN_MARK" as const,
      institutionId: institutionsMap["Archives Nationales d'Haïti (ANH)"],
      institutionName: "Bibliothèque Nationale d'Haïti",
      ownerId: admin.id,
      discipline: "Anthropologie & Sciences Sociales",
      contributors: [
        { name: "Anténor Firmin", role: "AUTHOR", order: 1 },
      ],
      pageCount: 662,
      fileSize: 7850000,
    },
    {
      title: "Ainsi parla l'Oncle : Essais d'ethnographie haïtienne et réhabilitation du folklore",
      slug: "ainsi-parla-l-oncle-jean-price-mars-ethnographie",
      type: "BOOK_ESSAY" as const,
      abstract: "Manifeste fondateur de l'indigénisme haïtien et précurseur du mouvement de la Négritude. Le Dr Jean Price-Mars y réhabilite le patrimoine culturel populaire, les contes, les traditions orales et la spiritualité vaudou face à l'aliénation culturelle et à l'occupation militaire américaine (1915-1934).",
      language: "fra",
      publicationYear: 1928,
      accessLevel: "OPEN_ACCESS" as const,
      license: "PUBLIC_DOMAIN_MARK" as const,
      institutionId: institutionsMap["Université d'État d'Haïti (UEH)"],
      institutionName: "Université d'État d'Haïti",
      ownerId: admin.id,
      discipline: "Anthropologie & Sciences Sociales",
      contributors: [
        { name: "Dr. Jean Price-Mars", role: "AUTHOR", order: 1 },
      ],
      pageCount: 220,
      fileSize: 2840000,
    },
    {
      title: "Évaluation intégrée de la dégradation des bassins versants et dynamique du couvert forestier du Massif de la Selle (1986-2024)",
      slug: "evaluation-degradation-bassins-versants-massif-de-la-selle",
      type: "REPORT_STUDY" as const,
      abstract: "Rapport technique fondé sur le traitement d'images satellitaires multispectrales Landsat et Sentinel-2 sur une période de 38 ans. Il quantifie la régression forestière et les zones critiques d'érosion hydrique dans le plus haut massif montagneux d'Haïti, identifiant des corridors prioritaires pour la restauration écologique.",
      language: "fra",
      publicationYear: 2024,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Observatoire National de l'Environnement et de la Vulnérabilité"],
      institutionName: "Observatoire National de l'Environnement",
      ownerId: authorAgronomie.id,
      discipline: "Sciences Agronomiques & Écologie",
      contributors: [
        { name: "Agr. Pierre-Richard Casimir", role: "AUTHOR", order: 1 },
        { name: "Ing. Fabienne Dorsainvil", role: "AUTHOR", order: 2 },
      ],
      pageCount: 96,
      fileSize: 5120000,
    },
    {
      title: "Épidémiologie moléculaire des souches de Vibrio cholerae en Haïti : Dynamique de transmission et profils d'antibiorésistance",
      slug: "epidemiologie-moleculaire-vibrio-cholerae-haiti-antibiogramme",
      type: "ARTICLE_PAPER" as const,
      abstract: "Cette étude collaborative analyse le séquençage génomique de 142 isolats cliniques de Vibrio cholerae O1 prélevés dans 5 départements sanitaires entre 2022 et 2024. Les résultats caractérisent la diffusion de clones multirésistants aux fluoroquinolones et précisent les cibles prioritaires de chloration de l'eau en milieu périurbain.",
      language: "fra",
      publicationYear: 2024,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Laboratoire National de Santé Publique (LNSP)"],
      institutionName: "Laboratoire National de Santé Publique",
      ownerId: authorUeh.id,
      discipline: "Santé Publique & Microbiologie",
      contributors: [
        { name: "Dr. Patricia Charles", role: "AUTHOR", order: 1 },
        { name: "Dr. Yves Rameau", role: "AUTHOR", order: 2 },
      ],
      pageCount: 18,
      fileSize: 1140000,
    },
    {
      title: "L'évolution du régime foncier haïtien : de l'affermage d'État colonial à l'insécurité foncière paysanne contemporaine",
      slug: "evolution-regime-foncier-haitien-insecurite-fonciere-paysanne",
      type: "THESIS_DISSERTATION" as const,
      abstract: "Étude juridique et historique sur la dualité entre droit écrit hérité du Code civil napoléonien et pratiques coutumières informelles de transmission successorale dans les campagnes haïtiennes. L'auteur propose des voies de codification du cadastre rural participatif.",
      language: "fra",
      publicationYear: 2021,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY_NC" as const,
      institutionId: institutionsMap["Université d'État d'Haïti (UEH)"],
      institutionName: "Faculté de Droit et des Sciences Économiques (FDSE-UEH)",
      defenseInstitution: "Université d'État d'Haïti",
      ownerId: authorUeh.id,
      discipline: "Histoire & Droit Constitutionnel",
      contributors: [
        { name: "Me Frantz Guerrier", role: "AUTHOR", order: 1 },
        { name: "Prof. Monferrier Dorval (In Memoriam)", role: "ADVISOR", order: 2 },
      ],
      pageCount: 198,
      fileSize: 3450000,
    },
    {
      title: "Transferts financiers de la diaspora haïtienne et sécurité alimentaire : Analyse microéconomique des ménages ruraux de l'Artibonite",
      slug: "transferts-diaspora-haitienne-securite-alimentaire-artibonite",
      type: "REPORT_STUDY" as const,
      abstract: "À partir d'une enquête menée auprès de 850 ménages rizicoles dans la basse vallée de l'Artibonite, ce rapport quantifie l'impact des remises migratoires sur l'investissement productif agricole comparé à la consommation immédiate.",
      language: "fra",
      publicationYear: 2025,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Université Quisqueya (UniQ)"],
      institutionName: "Université Quisqueya",
      ownerId: authorQuisqueya.id,
      discipline: "Sciences Économiques & Développement",
      contributors: [
        { name: "Dr. Claudy Pierre", role: "AUTHOR", order: 1 },
      ],
      pageCount: 84,
      fileSize: 2190000,
    },
    {
      title: "Sociolinguistique de l'alternance codique créole-français dans le système éducatif haïtien : Enjeux didactiques et cognitifs",
      slug: "sociolinguistique-alternance-creole-francais-education-haiti",
      type: "THESIS_DISSERTATION" as const,
      abstract: "Cette recherche étudie empiriquement les pratiques réelles d'enseignement bilingue au sein de 30 écoles fondamentales des départements de l'Ouest et du Centre. Elle plaide pour une pédagogie convergente valorisant le créole haïtien comme langue première d'acquisition des compétences scientifiques fondamentales.",
      language: "fra",
      publicationYear: 2024,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Université d'État d'Haïti (UEH)"],
      institutionName: "Université d'État d'Haïti",
      defenseInstitution: "Faculté de Linguistique Appliquée (FLA-UEH)",
      ownerId: authorUeh.id,
      discipline: "Sciences du Langage & Linguistique",
      contributors: [
        { name: "Dr. Mirlande Beaubrun", role: "AUTHOR", order: 1 },
      ],
      pageCount: 260,
      fileSize: 4120000,
    },
    {
      title: "Acte de l'Indépendance d'Haïti et Proclamation des Généraux de l'Armée Indigène (1er Janvier 1804 aux Gonaïves)",
      slug: "acte-independance-haiti-1804-gonaives-boisrond-tonnerre",
      type: "HISTORICAL_ARCHIVE" as const,
      abstract: "L'acte fondateur de la République d'Haïti et de la première république noire du monde. Rédigé par Louis Boisrond-Tonnerre à l'issue de la victorieuse révolution haïtienne de 1803, il proclame à la face des nations l'indépendance imprescriptible et le serment de vivre libre ou de mourir.",
      language: "fra",
      publicationYear: 1804,
      accessLevel: "OPEN_ACCESS" as const,
      license: "PUBLIC_DOMAIN_MARK" as const,
      institutionId: institutionsMap["Archives Nationales d'Haïti (ANH)"],
      institutionName: "Archives Nationales d'Haïti",
      ownerId: admin.id,
      discipline: "Histoire & Droit Constitutionnel",
      contributors: [
        { name: "Louis Boisrond-Tonnerre", role: "AUTHOR", order: 1 },
        { name: "Jean-Jacques Dessalines", role: "AUTHOR", order: 2 },
      ],
      pageCount: 8,
      fileSize: 520000,
    },
    {
      title: "Valorisation biotechnologique des plantes médicinales endémiques d'Haïti : Criblage phytochimique et potentiel antioxydant de Phyllanthus amarus",
      slug: "valorisation-plantes-medicinales-haiti-phyllanthus-amarus",
      type: "ARTICLE_PAPER" as const,
      abstract: "Extraction et caractérisation par chromatographie HPLC-MS des métabolites secondaires de spécimens botaniques collectés dans le parc national Macaya. L'étude met en évidence des concentrations élevées en lignanes et flavonoïdes hépatoprotecteurs.",
      language: "fra",
      publicationYear: 2025,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Université Quisqueya (UniQ)"],
      institutionName: "Centre de Recherche et d'Analyse des Molécules d'Origine Végétale",
      ownerId: authorQuisqueya.id,
      discipline: "Pharmacologie & Chimie Naturelle",
      contributors: [
        { name: "Prof. Guerda Alexis", role: "AUTHOR", order: 1 },
        { name: "Dr. Michelson Dorcé", role: "AUTHOR", order: 2 },
      ],
      pageCount: 22,
      fileSize: 1840000,
    },
    {
      title: "Potentiel d'énergie solaire photovoltaïque et micro-réseaux insulaires dans la péninsule du Sud d'Haïti",
      slug: "potentiel-solaire-photovoltaique-micro-reseaux-sud-haiti",
      type: "REPORT_STUDY" as const,
      abstract: "Étude d'ingénierie portant sur l'implantation de 12 micro-réseaux solaires hybrides (PV + stockage lithium-ion) dans les zones côtières non raccordées au réseau électrique national d'EDH. Analyse techno-économique des coûts actualisés de l'énergie (LCOE).",
      language: "fra",
      publicationYear: 2024,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY" as const,
      institutionId: institutionsMap["Faculté des Sciences de Port-au-Prince (FDS-UEH)"],
      institutionName: "Groupe de Recherche en Énergies Renouvelables (GRER)",
      ownerId: authorUeh.id,
      discipline: "Énergies Renouvelables & Physique Appliquée",
      contributors: [
        { name: "Ing. Ronald Germain", role: "AUTHOR", order: 1 },
      ],
      pageCount: 68,
      fileSize: 3200000,
    },
    {
      title: "Suzanne Comhaire-Sylvain et les pionnières des sciences sociales dans les Caraïbes francophones",
      slug: "suzanne-comhaire-sylvain-pionnieres-sciences-sociales-caraibes",
      type: "BOOK_ESSAY" as const,
      abstract: "Monographie biographique et épistémologique consacrée à la première femme docteure en anthropologie d'Haïti (Sorbonne, 1937), élève de Marcel Mauss et collaboratrice de Bronislaw Malinowski. L'ouvrage retrace ses travaux pionniers sur les contes haïtiens et la morphologie de la langue créole.",
      language: "fra",
      publicationYear: 2023,
      accessLevel: "OPEN_ACCESS" as const,
      license: "CC_BY_SA" as const,
      institutionId: institutionsMap["Université d'État d'Haïti (UEH)"],
      institutionName: "Université d'État d'Haïti",
      ownerId: authorUeh.id,
      discipline: "Anthropologie & Sciences Sociales",
      contributors: [
        { name: "Dr. Nadine Voltaire", role: "AUTHOR", order: 1 },
      ],
      pageCount: 240,
      fileSize: 3820000,
    },
  ];

  console.log(`📚 Enregistrement de ${documentsSeed.length} documents de référence...`);

  for (const docData of documentsSeed) {
    const permId = generatePermanentIdentifier(docData.publicationYear);

    // Upsert Document
    const document = await prisma.document.upsert({
      where: { slug: docData.slug },
      update: { isSeed: true },
      create: {
        slug: docData.slug,
        permanentIdentifier: permId,
        title: docData.title,
        abstract: docData.abstract,
        type: docData.type,
        language: docData.language,
        publicationYear: docData.publicationYear,
        accessLevel: docData.accessLevel,
        license: docData.license,
        status: "PUBLISHED",
        isSeed: true,
        institutionId: docData.institutionId,
        institutionName: docData.institutionName,
        defenseInstitution: docData.defenseInstitution,
        ownerId: docData.ownerId,
        honorDeclarationAccepted: true,
      },
    });

    // Contributors
    for (const contrib of docData.contributors) {
      await prisma.contributor.create({
        data: {
          documentId: document.id,
          name: contrib.name,
          role: contrib.role,
          orcid: (contrib as any).orcid || null,
          order: contrib.order,
        },
      });
    }

    // Attach Subject / Discipline
    const subjectId = subjectsMap[docData.discipline];
    if (subjectId) {
      await prisma.documentSubject.upsert({
        where: {
          documentId_subjectId: {
            documentId: document.id,
            subjectId,
          },
        },
        update: {},
        create: {
          documentId: document.id,
          subjectId,
        },
      });
    }

    // Create Initial DocumentVersion (v1)
    const version = await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        versionNumber: 1,
        changelog: "Dépôt initial de l'œuvre et conservation du fichier maître.",
        isCurrent: true,
      },
    });

    // Create FileAssets for all 7 roles
    const roles = [
      { role: "MASTER" as const, mime: "application/pdf", keySuffix: "master.pdf", size: docData.fileSize },
      { role: "ARCHIVE_PDFA" as const, mime: "application/pdf", keySuffix: "archive_pdfa.pdf", size: Math.round(docData.fileSize * 1.1) },
      { role: "READING" as const, mime: "application/pdf", keySuffix: "reading.pdf", size: Math.round(docData.fileSize * 0.7) },
      { role: "MOBILE" as const, mime: "application/pdf", keySuffix: "mobile.pdf", size: Math.round(docData.fileSize * 0.4) },
      { role: "COVER_SM" as const, mime: "image/webp", keySuffix: "cover_sm.webp", size: 45000 },
      { role: "COVER_LG" as const, mime: "image/webp", keySuffix: "cover_lg.webp", size: 180000 },
      { role: "OCR_TEXT" as const, mime: "text/plain", keySuffix: "ocr.txt", size: 95000 },
    ];

    for (const r of roles) {
      await prisma.fileAsset.create({
        data: {
          versionId: version.id,
          role: r.role,
          storageKey: `documents/${permId}/v1/${r.keySuffix}`,
          storageBackend: "VPS_LOCAL",
          sizeBytes: BigInt(r.size),
          mimeType: r.mime,
          sha256: `dummy-sha256-${permId}-${r.role.toLowerCase()}`,
          pageCount: r.role === "MASTER" ? docData.pageCount : null,
        },
      });
    }

    // Seed engagement stats across past days
    const days = [1, 2, 3, 5, 7, 10];
    for (const d of days) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      await prisma.documentDailyStat.create({
        data: {
          documentId: document.id,
          date,
          countryCode: "HT",
          viewsCount: Math.floor(Math.random() * 40) + 10,
          readsCount: Math.floor(Math.random() * 20) + 5,
          downloadsCount: Math.floor(Math.random() * 15) + 2,
          citationsCount: Math.floor(Math.random() * 5),
        },
      });
    }
  }

  console.log("🎉 Ensemencement achevé avec succès ! 15 œuvres académiques et historiques prêtes à l'emploi.");
}

main()
  .catch((e) => {
    console.error("Erreur durant l'ensemencement:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
