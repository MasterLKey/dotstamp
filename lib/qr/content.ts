import type {
  QrContent,
  QrContentWifi,
  QrContentVcard,
  QrContentEmail,
  QrContentSms,
  QrContentLocation,
} from "./types";

/**
 * Returns the redirect URL that gets baked into a dynamic QR code.
 * Points to NEXT_PUBLIC_REDIRECT_BASE_URL in production (the Cloudflare Worker domain)
 * or localhost in development.
 */
export function getRedirectUrl(shortCode: string): string {
  const base =
    process.env.NEXT_PUBLIC_REDIRECT_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";
  return `${base}/r/${shortCode}`;
}

/**
 * Encode structured content into the string that gets embedded in the QR code.
 */
export function encodeContent(content: QrContent): string {
  switch (content.type) {
    case "url":
      return content.url;

    case "text":
      return content.text;

    case "phone":
      return `tel:${content.phone}`;

    case "whatsapp":
      return `https://wa.me/${(content as { type: "whatsapp"; phone: string }).phone}`;

    case "instagram":
      return `https://instagram.com/${(content as { type: "instagram"; username: string }).username}`;

    case "tiktok":
      return `https://tiktok.com/@${(content as { type: "tiktok"; username: string }).username}`;

    case "facebook":
      return `https://facebook.com/${(content as { type: "facebook"; page: string }).page}`;

    case "linkedin":
      return `https://linkedin.com/in/${(content as { type: "linkedin"; profile: string }).profile}`;

    case "app_store":
      return (content as { type: "app_store"; url: string }).url;

    case "play_store":
      return (content as { type: "play_store"; url: string }).url;

    case "wifi": {
      const w = content as QrContentWifi;
      const enc = w.encryption === "nopass" ? "nopass" : w.encryption;
      const hidden = w.hidden ? ";H:true" : "";
      return `WIFI:T:${enc};S:${escape(w.ssid)};P:${escape(w.password)}${hidden};;`;
    }

    case "email": {
      const e = content as QrContentEmail;
      const params: string[] = [];
      if (e.subject) params.push(`subject=${encodeURIComponent(e.subject)}`);
      if (e.body) params.push(`body=${encodeURIComponent(e.body)}`);
      return `mailto:${e.to}${params.length ? "?" + params.join("&") : ""}`;
    }

    case "sms": {
      const s = content as QrContentSms;
      return `sms:${s.phone}${s.message ? `?body=${encodeURIComponent(s.message)}` : ""}`;
    }

    case "vcard": {
      const v = content as QrContentVcard;
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${v.firstName} ${v.lastName}`,
        `N:${v.lastName};${v.firstName};;;`,
        v.phone ? `TEL:${v.phone}` : "",
        v.email ? `EMAIL:${v.email}` : "",
        v.company ? `ORG:${v.company}` : "",
        v.title ? `TITLE:${v.title}` : "",
        v.website ? `URL:${v.website}` : "",
        "END:VCARD",
      ].filter(Boolean);
      return lines.join("\n");
    }

    case "location": {
      const l = content as QrContentLocation;
      return `geo:${l.lat},${l.lng}`;
    }

    default:
      return "";
  }
}

function escape(s: string): string {
  return s.replace(/([\\;,"])/g, "\\$1");
}
