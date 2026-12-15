/**
 * Autenticação do admin, compartilhada entre middleware.ts (Edge) e a rota de login.
 * Usa apenas Web Crypto, disponível nos dois runtimes.
 */

export const ADMIN_COOKIE = "admin_token";

const DEV_SECRET = "dev-secret";

const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Valor do cookie de sessão: HMAC-SHA256 da senha assinado com o segredo, em hex. */
export async function computeAdminToken(secret: string, password: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(password)));
}

/** Comparação em tempo constante sobre os bytes UTF-8. */
export function constantTimeEqual(a: string | undefined, b: string): boolean {
  if (typeof a !== "string") return false;
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  const len = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < len; i++) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

/** Compara os digests SHA-256, para que o tamanho da senha correta não vaze pelo tempo. */
export async function verifyPassword(input: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all(
    [input, expected].map(async (v) =>
      toHex(await crypto.subtle.digest("SHA-256", encoder.encode(v)))
    )
  );
  return constantTimeEqual(a, b);
}

/** Segredo HMAC efetivo; o valor padrão existe somente em desenvolvimento. */
export function resolveAdminSecret(
  secret: string | undefined,
  isDevelopment: boolean
): string | undefined {
  return secret || (isDevelopment ? DEV_SECRET : undefined);
}
