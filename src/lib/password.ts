import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 2 ** 16, R = 8, P = 1, LEN = 32;
const derive = (pw: string, salt: Buffer, n: number, r: number, p: number, len: number) =>
  new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, len, { N: n, r, p, maxmem: 256 * n * r }, (e, k) => (e ? no(e) : ok(k))));

export const MIN_PASSWORD = 12;

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return ['scrypt', N, R, P, salt.toString('base64'), (await derive(pw, salt, N, R, P, LEN)).toString('base64')].join('$');
}

export async function checkPassword(pw: string, stored: string) {
  const [alg, n, r, p, salt, hash] = stored.split('$');
  if (alg !== 'scrypt' || !salt || !hash) return false;
  const want = Buffer.from(hash, 'base64');
  return timingSafeEqual(want, await derive(pw, Buffer.from(salt, 'base64'), Number(n), Number(r), Number(p), want.length));
}
