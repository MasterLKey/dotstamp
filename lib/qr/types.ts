// All design options for a QR code, stored as JSON in the database

export type DotType =
  | "square"
  | "dots"
  | "rounded"
  | "extra-rounded"
  | "classy"
  | "classy-rounded"
  | "diamond"
  | "star";

export type CornerSquareType = "square" | "extra-rounded" | "dot";
export type CornerDotType = "square" | "dot";

export type GradientType = "linear" | "radial";

export interface GradientStop {
  offset: number; // 0–1
  color: string;  // hex
}

export interface Gradient {
  type: GradientType;
  rotation?: number;
  colorStops: GradientStop[];
}

export interface QrDesignConfig {
  // Dot / body style
  dotsType: DotType;
  dotsColor: string;
  dotsGradient?: Gradient;

  // Corner (eye frame) style
  cornersSquareType: CornerSquareType;
  cornersSquareColor: string;

  // Corner dot (eye ball) style
  cornersDotType: CornerDotType;
  cornersDotColor: string;

  // Background
  backgroundColor: string;
  backgroundTransparent: boolean;

  // Logo
  logoUrl?: string;
  logoSize?: number; // 0.1–0.4, fraction of QR width
  logoMargin?: number;

  // Frame / CTA
  frame?: {
    text: string;
    fontFamily: string;
    fontSize: number;
    color: string;
    backgroundColor: string;
    position: "bottom" | "top";
  };

  // Output
  width: number; // px, for download
  margin: number;
}

export const DEFAULT_DESIGN: QrDesignConfig = {
  dotsType: "square",
  dotsColor: "#000000",
  cornersSquareType: "square",
  cornersSquareColor: "#000000",
  cornersDotType: "square",
  cornersDotColor: "#000000",
  backgroundColor: "#ffffff",
  backgroundTransparent: false,
  logoSize: 0.3,
  logoMargin: 5,
  width: 1000,
  margin: 10,
};

// QR content types
export type QrContentType =
  | "url"
  | "wifi"
  | "vcard"
  | "email"
  | "sms"
  | "phone"
  | "whatsapp"
  | "instagram"
  | "tiktok"
  | "facebook"
  | "linkedin"
  | "app_store"
  | "play_store"
  | "pdf"
  | "text"
  | "location"
  | "event"
  | "crypto"
  | "menu";

export interface QrContentUrl { type: "url"; url: string }
export interface QrContentWifi {
  type: "wifi";
  ssid: string;
  password: string;
  encryption: "WPA" | "WEP" | "nopass";
  hidden: boolean;
}
export interface QrContentVcard {
  type: "vcard";
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  company?: string;
  title?: string;
  website?: string;
}
export interface QrContentText { type: "text"; text: string }
export interface QrContentEmail {
  type: "email";
  to: string;
  subject?: string;
  body?: string;
}
export interface QrContentSms { type: "sms"; phone: string; message?: string }
export interface QrContentPhone { type: "phone"; phone: string }
export interface QrContentLocation { type: "location"; lat: number; lng: number; label?: string }
export interface QrContentSocial {
  type: "whatsapp" | "instagram" | "tiktok" | "facebook" | "linkedin";
  handle?: string;
  phone?: string;
  username?: string;
  page?: string;
  profile?: string;
  url?: string;
}
export interface QrContentAppStore {
  type: "app_store" | "play_store";
  url: string;
}

export type QrContent =
  | QrContentUrl
  | QrContentWifi
  | QrContentVcard
  | QrContentText
  | QrContentEmail
  | QrContentSms
  | QrContentPhone
  | QrContentLocation
  | QrContentSocial
  | QrContentAppStore;
