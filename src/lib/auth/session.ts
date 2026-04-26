import { jwtVerify, SignJWT } from 'jose';

export type SessionPayload = { sub: string };

const ALG = 'HS256';

function getKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signSession(
  payload: SessionPayload,
  secret: string,
  expiresInSeconds: number,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ sub: payload.sub })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt(now)
    .setExpirationTime(now + expiresInSeconds)
    .sign(getKey(secret));
}

export async function verifySession(token: string, secret: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, getKey(secret), { algorithms: [ALG] });
  if (typeof payload.sub !== 'string') throw new Error('Invalid payload');
  return { sub: payload.sub };
}
