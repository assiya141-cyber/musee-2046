/**
 * Lock 3: the vault's access log for the night (fiction). Every IP address
 * comes from the ranges RFC 5737 reserves for documentation (192.0.2.0/24,
 * 198.51.100.0/24, 203.0.113.0/24): they belong to no one.
 *
 * The story in the log: ordinary visitors, a curator who mistypes the password
 * once, a scanner that finds nothing, and the Eraser (203.0.113.77), who
 * follows the robots.txt trail of lock 1, brute-forces the vault, downloads
 * the memories and erases them. 192.0.2.77 is a decoy for careless readers.
 */

export type LogLine = {
  time: string;
  ip: string;
  method: "GET" | "POST" | "DELETE";
  path: string;
  status: number;
  size: number;
  agent: string;
};

const FIREFOX_ANDROID = "Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0";
const SAFARI_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 Version/19.1 Mobile Safari/604.1";
const CHROME_WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36";
const FIREFOX_LINUX = "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0";
const NMAP = "Mozilla/5.0 (compatible; Nmap Scripting Engine; https://nmap.org/book/nse.html)";
const SCRIPT = "python-requests/2.32.3";

const line = (time: string, ip: string, method: LogLine["method"], path: string, status: number, size: number, agent: string): LogLine => ({
  time,
  ip,
  method,
  path,
  status,
  size,
  agent,
});

const bruteForce = ["03:13:40", "03:13:43", "03:13:46", "03:13:49", "03:13:52", "03:13:55", "03:13:58", "03:14:01", "03:14:04"].map((t) =>
  line(t, "203.0.113.77", "POST", "/coffre/login", 401, 512, SCRIPT),
);

export const vaultLog: readonly LogLine[] = [
  line("02:51:04", "192.0.2.14", "GET", "/fr", 200, 18412, FIREFOX_ANDROID),
  line("02:51:09", "192.0.2.14", "GET", "/fr/collections", 200, 22630, FIREFOX_ANDROID),
  line("02:52:31", "198.51.100.61", "GET", "/ar", 200, 19008, CHROME_WINDOWS),
  line("02:52:47", "192.0.2.14", "GET", "/fr/collections/ia", 200, 35120, FIREFOX_ANDROID),
  line("02:53:15", "198.51.100.61", "GET", "/ar/collections/espace", 200, 31877, CHROME_WINDOWS),
  line("02:54:02", "203.0.113.9", "GET", "/en", 200, 18377, SAFARI_IPHONE),
  line("02:54:40", "203.0.113.9", "GET", "/en/exposition", 200, 27214, SAFARI_IPHONE),
  line("02:56:18", "198.51.100.61", "GET", "/ar/avenir", 200, 24051, CHROME_WINDOWS),
  line("02:58:12", "192.0.2.10", "POST", "/coffre/login", 401, 512, FIREFOX_LINUX),
  line("02:58:20", "192.0.2.10", "POST", "/coffre/login", 200, 1204, FIREFOX_LINUX),
  line("02:58:31", "192.0.2.10", "GET", "/coffre/", 200, 8830, FIREFOX_LINUX),
  line("02:59:02", "192.0.2.10", "GET", "/coffre/logout", 200, 410, FIREFOX_LINUX),
  line("03:01:44", "203.0.113.9", "GET", "/en/collection-insolite", 200, 29930, SAFARI_IPHONE),
  line("03:03:27", "192.0.2.77", "GET", "/fr/collections/medecine", 200, 30412, CHROME_WINDOWS),
  line("03:05:10", "198.51.100.23", "GET", "/wp-admin/", 404, 153, NMAP),
  line("03:05:10", "198.51.100.23", "GET", "/.env", 404, 153, NMAP),
  line("03:05:11", "198.51.100.23", "GET", "/phpmyadmin/", 404, 153, NMAP),
  line("03:05:11", "198.51.100.23", "GET", "/.git/config", 404, 153, NMAP),
  line("03:05:12", "198.51.100.23", "GET", "/coffre/", 403, 287, NMAP),
  line("03:07:55", "192.0.2.77", "GET", "/fr/visite", 200, 21788, CHROME_WINDOWS),
  line("03:09:30", "198.51.100.61", "GET", "/ar/collections/ia", 200, 35302, CHROME_WINDOWS),
  line("03:11:52", "203.0.113.77", "GET", "/robots.txt", 200, 74, SCRIPT),
  line("03:11:55", "203.0.113.77", "GET", "/reserve-2046/", 200, 402, SCRIPT),
  line("03:11:58", "203.0.113.77", "GET", "/reserve-2046/cle-secours.txt.bak", 200, 58, SCRIPT),
  line("03:12:40", "192.0.2.14", "GET", "/fr/collections/espace", 200, 31650, FIREFOX_ANDROID),
  ...bruteForce,
  line("03:14:07", "203.0.113.77", "POST", "/coffre/login", 200, 1204, SCRIPT),
  line("03:14:09", "203.0.113.77", "GET", "/coffre/souvenirs/export.zip", 200, 48211337, SCRIPT),
  line("03:14:31", "203.0.113.77", "DELETE", "/coffre/souvenirs/2046", 204, 0, SCRIPT),
  line("03:14:33", "203.0.113.77", "DELETE", "/coffre/souvenirs/2045", 204, 0, SCRIPT),
  line("03:14:35", "203.0.113.77", "DELETE", "/coffre/souvenirs/2044", 204, 0, SCRIPT),
  line("03:15:20", "203.0.113.9", "GET", "/en/avenir", 200, 23990, SAFARI_IPHONE),
  line("03:16:02", "192.0.2.77", "GET", "/fr/exposition", 200, 27101, CHROME_WINDOWS),
];

export type Tower = { ip: string; lines: readonly LogLine[]; refused: number; erased: number };

/** One tower per IP address, in the order they first appear in the log. */
export const towers: readonly Tower[] = (() => {
  const byIp = new Map<string, LogLine[]>();
  for (const l of vaultLog) byIp.set(l.ip, [...(byIp.get(l.ip) ?? []), l]);
  return [...byIp].map(([ip, lines]) => ({
    ip,
    lines,
    refused: lines.filter((l) => l.status >= 400).length,
    erased: lines.filter((l) => l.method === "DELETE").length,
  }));
})();
