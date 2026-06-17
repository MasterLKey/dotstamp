export interface Env {
  MAIN_APP_URL: string;        // e.g. https://app.yourdomain.com
  INTERNAL_API_TOKEN: string;  // shared secret — set via: wrangler secret put INTERNAL_API_TOKEN
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Only handle /r/:shortcode paths
    const match = url.pathname.match(/^\/r\/([A-Za-z0-9_-]+)$/);
    if (!match) {
      return Response.redirect(`${env.MAIN_APP_URL}/not-found`, 302);
    }

    const shortcode = match[1];

    // Collect request metadata to pass to main app for scan logging
    const ua = request.headers.get("User-Agent") ?? "";
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const referer = request.headers.get("Referer") ?? "";
    const country = request.headers.get("CF-IPCountry") ?? "";
    const city = request.headers.get("CF-IPCity") ?? "";
    const region = request.headers.get("CF-Region") ?? "";

    // Call the main app's internal API to get the redirect target and log the scan
    const apiUrl = new URL(`/api/internal/r/${shortcode}`, env.MAIN_APP_URL);
    apiUrl.searchParams.set("ua", ua);
    apiUrl.searchParams.set("ip", ip);
    if (referer) apiUrl.searchParams.set("referer", referer);
    if (country) apiUrl.searchParams.set("country", country);
    if (city) apiUrl.searchParams.set("city", city);
    if (region) apiUrl.searchParams.set("region", region);

    let target: string;

    try {
      const res = await fetch(apiUrl.toString(), {
        headers: {
          "x-internal-token": env.INTERNAL_API_TOKEN,
          "User-Agent": "qr-maker-redirect-worker/1.0",
        },
        // Short timeout — don't keep the user waiting
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) {
        return Response.redirect(`${env.MAIN_APP_URL}/not-found`, 302);
      }

      const data = await res.json() as { target: string };
      target = data.target;
    } catch {
      // If the main app is unreachable, send to not-found rather than hanging
      return Response.redirect(`${env.MAIN_APP_URL}/not-found`, 302);
    }

    // 302 so scanners always hit the worker (not cached by browser)
    return Response.redirect(target, 302);
  },
};
