/**
 * Client IP for rate limiting, from headers the platform sets. Returns `null`
 * when unknown.
 *
 * On Vercel, `x-vercel-forwarded-for` and `x-real-ip` are written by the edge
 * and overwrite anything the client sends. `X-Forwarded-For` is not used: its
 * leftmost entry is whatever the client put there, so trusting it would let
 * anyone pick a fresh IP (and a fresh allowance) per request.
 *
 * The value is normalized with `rateLimitIpKey`: an IPv6 client is counted by
 * its /64 network (one subscriber usually gets a whole /64, so per-address
 * keys would hand out unlimited fresh allowances), and an IPv4-mapped IPv6
 * address counts as the IPv4 address.
 *
 * Off Vercel (local `next dev` / `next start`) none of these is set, so
 * callers get `null` and decide: usage limits skip unknown subjects, the
 * password reset route fails closed.
 */
export function getClientIp(headers: Headers): string | null {
  const vercel = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercel) return rateLimitIpKey(vercel);
  const real = headers.get('x-real-ip')?.trim();
  return real ? rateLimitIpKey(real) : null;
}

const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

/**
 * Rate-limit key for an IP address: IPv4 unchanged, IPv4-mapped IPv6
 * (`::ffff:1.2.3.4`) as the IPv4 address, any other IPv6 address as its /64
 * prefix (`2001:db8:1:1::/64`). Anything that does not parse is returned
 * trimmed and lower-cased.
 */
export function rateLimitIpKey(raw: string): string {
  let ip = raw.trim().toLowerCase();
  if (ip.startsWith('[') && ip.includes(']')) ip = ip.slice(1, ip.indexOf(']'));
  const zone = ip.indexOf('%');
  if (zone !== -1) ip = ip.slice(0, zone);
  if (IPV4_RE.test(ip) || !ip.includes(':')) return ip;

  const hextets = expandIpv6(ip);
  if (!hextets) return ip;
  // IPv4-mapped (::ffff:a.b.c.d) → the IPv4 address.
  if (hextets.slice(0, 5).every((h) => h === 0) && hextets[5] === 0xffff) {
    return [hextets[6] >> 8, hextets[6] & 0xff, hextets[7] >> 8, hextets[7] & 0xff].join('.');
  }
  return `${hextets.slice(0, 4).map((h) => h.toString(16)).join(':')}::/64`;
}

/** The 8 hextets of an IPv6 address (with optional embedded IPv4), or `null`. */
function expandIpv6(ip: string): number[] | null {
  let text = ip;
  const lastColon = text.lastIndexOf(':');
  const v4 = IPV4_RE.exec(text.slice(lastColon + 1));
  if (v4) {
    const o = v4.slice(1).map(Number);
    if (o.some((n) => n > 255)) return null;
    // Rewrite the dotted tail as two hextets: ::ffff:1.2.3.4 -> ::ffff:102:304
    text = `${text.slice(0, lastColon + 1)}${((o[0] << 8) | o[1]).toString(16)}:${((o[2] << 8) | o[3]).toString(16)}`;
  }

  const parts = text.split('::');
  if (parts.length > 2) return null;
  const head = parts[0] ? parts[0].split(':') : [];
  const rest = parts.length === 2 && parts[1] ? parts[1].split(':') : [];
  const groups = [...head, ...rest];
  if (groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  if (parts.length === 1 ? groups.length !== 8 : groups.length > 7) return null;
  const all = parts.length === 2 ? [...head, ...new Array(8 - groups.length).fill('0'), ...rest] : groups;
  return all.map((g) => parseInt(g, 16));
}
