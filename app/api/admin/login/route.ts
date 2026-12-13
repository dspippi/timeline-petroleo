import { NextRequest, NextResponse } from "next/server";
import { computeAdminToken, getAdminCredentials, safeEqual } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  const creds = getAdminCredentials();
  if (!creds) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD e ADMIN_SECRET não configurados" },
      { status: 500 }
    );
  }

  let password = "";
  try {
    const body = await req.json();
    if (typeof body?.password === "string") password = body.password;
  } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  if (!safeEqual(password, creds.password)) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  const token = await computeAdminToken(creds.secret, password);

  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
