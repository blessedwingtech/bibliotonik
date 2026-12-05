import prisma from "@/lib/db";
import { getPlatformSettings } from "@/lib/services/settings/platformSettings";
import { DocumentType, AccessLevel, LicenseCode } from "@prisma/client";

export interface SearchFilters {
  query?: string;
  type?: DocumentType;
  discipline?: string;
  institutionName?: string;
  year?: number;
  accessLevel?: AccessLevel;
  license?: LicenseCode;
  page?: number;
  limit?: number;
  sortBy?: "relevance" | "date_desc" | "date_asc";
}

export interface SearchFacetItem {
  value: string;
  count: number;
}

export interface SearchResults {
  items: Array<{
    id: string;
    slug: string;
    permanentIdentifier: string;
    type: DocumentType;
    title: string;
    abstract: string;
    language: string;
    publicationYear: number;
    accessLevel: AccessLevel;
    license: LicenseCode;
    institutionName: string | null;
    createdAt: Date;
    contributors: Array<{ name: string; role: string }>;
  }>;
  total: number;
  page: number;
  totalPages: number;
  facets: {
    types: SearchFacetItem[];
    accessLevels: SearchFacetItem[];
  };
}

export interface ISearchService {
  search(filters: SearchFilters): Promise<SearchResults>;
}

export class PostgreSqlSearchService implements ISearchService {
  public async search(filters: SearchFilters): Promise<SearchResults> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 12));
    const skip = (page - 1) * limit;

    const settings = await getPlatformSettings();
    const where: any = {
      status: "PUBLISHED",
      ...(settings.showSeedData ? {} : { isSeed: false }),
    };

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.accessLevel) {
      where.accessLevel = filters.accessLevel;
    }

    if (filters.license) {
      where.license = filters.license;
    }

    if (filters.year) {
      where.publicationYear = filters.year;
    }

    if (filters.discipline) {
      where.subjects = {
        some: {
          subject: {
            name: {
              contains: filters.discipline,
              mode: "insensitive",
            },
          },
        },
      };
    }

    if (filters.institutionName) {
      where.institutionName = {
        contains: filters.institutionName,
        mode: "insensitive",
      };
    }

    if (filters.query && filters.query.trim().length > 0) {
      const q = filters.query.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { abstract: { contains: q, mode: "insensitive" } },
        { permanentIdentifier: { contains: q, mode: "insensitive" } },
        {
          contributors: {
            some: {
              name: { contains: q, mode: "insensitive" },
            },
          },
        },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    if (filters.sortBy === "date_asc") {
      orderBy = { publicationYear: "asc" };
    } else if (filters.sortBy === "date_desc") {
      orderBy = { publicationYear: "desc" };
    }

    const [items, total, typeGroup, accessGroup] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          slug: true,
          permanentIdentifier: true,
          type: true,
          title: true,
          abstract: true,
          language: true,
          publicationYear: true,
          accessLevel: true,
          license: true,
          institutionName: true,
          createdAt: true,
          contributors: {
            select: { name: true, role: true },
            orderBy: { order: "asc" },
          },
        },
      }),
      prisma.document.count({ where }),
      prisma.document.groupBy({
        by: ["type"],
        where: { status: "PUBLISHED" },
        _count: { type: true },
      }),
      prisma.document.groupBy({
        by: ["accessLevel"],
        where: { status: "PUBLISHED" },
        _count: { accessLevel: true },
      }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      facets: {
        types: typeGroup.map((g) => ({ value: g.type, count: g._count.type })),
        accessLevels: accessGroup.map((g) => ({
          value: g.accessLevel,
          count: g._count.accessLevel,
        })),
      },
    };
  }
}

export const searchService = new PostgreSqlSearchService();
