import { NextResponse } from "next/server";

import { getCookie } from "@/utils/helpers/cookie";

interface RouteContext {
  params: Promise<{ personId: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { personId } = await params;

  if (!/^\d+$/.test(personId)) {
    return NextResponse.json(
      { error: true, message: "Identificador de persona inválido." },
      { status: 400 },
    );
  }

  const token = await getCookie("msp");
  const host = process.env.NEXT_PUBLIC_BACKEND_HOST || "localhost";
  const port = process.env.NEXT_PUBLIC_BACKEND_PORT || "3000";

  try {
    const upstream = await fetch(
      `http://${host}:${port}/api/beneficiaries/persons/${personId}/photo`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      },
    );

    if (!upstream.ok) {
      return NextResponse.json(
        { error: true, message: "No se pudo obtener la foto." },
        { status: upstream.status },
      );
    }

    const headers = new Headers({
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      Pragma: "no-cache",
      Expires: "0",
    });

    return new NextResponse(await upstream.arrayBuffer(), { status: 200, headers });
  } catch {
    return NextResponse.json(
      { error: true, message: "No se pudo obtener la foto." },
      { status: 502 },
    );
  }
}
