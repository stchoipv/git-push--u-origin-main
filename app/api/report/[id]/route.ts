import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPurchaseIdFromCookie } from "@/lib/auth";
import fs from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeForHtmlScript(json: string) {
  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function stringifySafe(value: any) {
  return JSON.stringify(value, (_key, v) => (typeof v === "bigint" ? v.toString() : v));
}

/**
 * API endpoint version of the report route.
 * - Default: JSON
 * - Optional: ?format=html (renders the same HTML template as /report/[id])
 */
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const purchaseId = getPurchaseIdFromCookie();
    
    const isDev = process.env.NODE_ENV !== "production";
if (!isDev && (!purchaseId || purchaseId !== params.id)) {
      return new NextResponse("Not authorized (missing or mismatched purchaseId cookie)", { status: 401 });
    }

    const purchase = await prisma.purchase.findUnique({
      where: { id: params.id },
      select: { report: true },
    });

    if (!purchase?.report) {
      return new NextResponse("Report not found", { status: 404 });
    }

    let reportObj: any;
    try {
      reportObj = JSON.parse(purchase.report);
    } catch {
      return new NextResponse("Stored report is not valid JSON.", { status: 500 });
    }

    const url = new URL(request.url);
    const format = url.searchParams.get("format");

    if (format !== "html") {
      return NextResponse.json(reportObj, { headers: { "cache-control": "no-store" } });
    }

    const templatePath = path.join(process.cwd(), "templates", "report_template.html");
    const html = await fs.readFile(templatePath, "utf-8");

    const reportJson = escapeForHtmlScript(stringifySafe(reportObj));
    const out = html.replace("__REPORT_JSON__", reportJson);

    return new NextResponse(out, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (e: any) {
    console.error("[/api/report] unexpected error:", e);
    return new NextResponse(`Internal Server Error\n\n${e?.message ?? String(e)}`, {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}
