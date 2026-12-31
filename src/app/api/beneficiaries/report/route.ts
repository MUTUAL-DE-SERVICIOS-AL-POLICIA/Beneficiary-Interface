import { NextResponse } from "next/server";

import { getCookie } from "@/utils/helpers/cookie";

const ALLOWED_REPORTS = new Set(["registerFingerprints"]);

export async function GET(request: Request) {
  const input = new URL(request.url).searchParams;
  const report = input.get("report") ?? "";
  const dateFrom = input.get("dateFrom") ?? "";
  const dateTo = input.get("dateTo") ?? "";
  const allRecords = input.get("allRecords") === "true";

  if (
    !ALLOWED_REPORTS.has(report) ||
    (!allRecords &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(dateTo)))
  ) {
    return NextResponse.json(
      { error: true, message: "Parámetros de reporte inválidos." },
      { status: 400 },
    );
  }

  const token = await getCookie("msp");
  const host = process.env.NEXT_PUBLIC_BACKEND_HOST || "localhost";
  const port = process.env.NEXT_PUBLIC_BACKEND_PORT || "3000";
  const query = new URLSearchParams({
    dateFrom,
    dateTo,
    allRecords: String(allRecords),
  });

  try {
    const upstream = await fetch(
      `http://${host}:${port}/api/beneficiaries/reports/${report}?${query.toString()}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      },
    );

    if (!upstream.ok) {
      return NextResponse.json(
        { error: true, message: "No se pudo generar el reporte." },
        { status: upstream.status },
      );
    }

    const headers = new Headers({
      "Content-Type": upstream.headers.get("content-type") ?? "text/csv; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      Pragma: "no-cache",
      Expires: "0",
    });
    const disposition = upstream.headers.get("content-disposition");

    if (disposition) {
      headers.set("Content-Disposition", disposition);
    }

    return new NextResponse(await upstream.arrayBuffer(), { status: 200, headers });
  } catch {
    return NextResponse.json(
      { error: true, message: "No se pudo generar el reporte." },
      { status: 502 },
    );
  }
}
