import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  computeAdminToken,
  resolveAdminSecret,
  verifyPassword,
} from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const password =
    body && typeof body === "object" && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof password !== "string") {
    return NextResponse.json({ error: "Senha inválida" }, { status: 400 });
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: "ADMIN_PASSWORD não configurado" }, { status: 500 });
  }

  const secret = resolveAdminSecret(
    process.env.ADMIN_SECRET,
    process.env.NODE_ENV === "development"
  );
  if (!secret) {
    return NextResponse.json({ error: "ADMIN_SECRET não configurado" }, { status: 500 });
  }

  if (!(await verifyPassword(password, expected))) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  const token = await computeAdminToken(secret, password);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
