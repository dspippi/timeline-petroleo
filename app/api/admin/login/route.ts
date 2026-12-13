import { NextRequest, NextResponse } from "next/server";
import { createHash, createHmac, timingSafeEqual } from "crypto";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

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

  const secret = process.env.ADMIN_SECRET;
  if (!secret && process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "ADMIN_SECRET não configurado" }, { status: 500 });
  }

  if (!timingSafeEqual(sha256(password), sha256(expected))) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  const hmacSecret = secret || "dev-secret";
  const token = createHmac("sha256", hmacSecret).update(password).digest("hex");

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
