import { NextRequest, NextResponse } from "next/server";
import { handleOaiRequest, OaiParams } from "@/lib/services/oai/oaiPmhService";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params: OaiParams = {
    verb: searchParams.get("verb"),
    identifier: searchParams.get("identifier"),
    metadataPrefix: searchParams.get("metadataPrefix"),
    from: searchParams.get("from"),
    until: searchParams.get("until"),
    set: searchParams.get("set"),
    resumptionToken: searchParams.get("resumptionToken"),
  };

  const xmlResponse = await handleOaiRequest(params);

  return new NextResponse(xmlResponse, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=600",
    },
  });
}

export async function POST(request: NextRequest) {
  let params: OaiParams = {};

  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    params = {
      verb: formData.get("verb") as string | null,
      identifier: formData.get("identifier") as string | null,
      metadataPrefix: formData.get("metadataPrefix") as string | null,
      from: formData.get("from") as string | null,
      until: formData.get("until") as string | null,
      set: formData.get("set") as string | null,
      resumptionToken: formData.get("resumptionToken") as string | null,
    };
  } else if (contentType.includes("application/json")) {
    try {
      params = await request.json();
    } catch {
      params = {};
    }
  } else {
    // Fallback to URL search parameters
    const { searchParams } = new URL(request.url);
    params = {
      verb: searchParams.get("verb"),
      identifier: searchParams.get("identifier"),
      metadataPrefix: searchParams.get("metadataPrefix"),
      from: searchParams.get("from"),
      until: searchParams.get("until"),
      set: searchParams.get("set"),
      resumptionToken: searchParams.get("resumptionToken"),
    };
  }

  const xmlResponse = await handleOaiRequest(params);

  return new NextResponse(xmlResponse, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=600",
    },
  });
}
