"use client";

import { useEditorStore } from "@/store/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { QrContentType } from "@/lib/qr/types";

const CONTENT_TYPES: { value: QrContentType; label: string }[] = [
  { value: "url", label: "Website URL" },
  { value: "wifi", label: "WiFi" },
  { value: "vcard", label: "Contact Card" },
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "phone", label: "Phone" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "app_store", label: "App Store (iOS)" },
  { value: "play_store", label: "Play Store (Android)" },
  { value: "location", label: "Location" },
  { value: "text", label: "Plain Text" },
];

export function ContentPanel() {
  const { content, setContent, isDynamic, setIsDynamic, destinationUrl, setDestinationUrl, name, setName } =
    useEditorStore();

  const currentType = content.type as QrContentType;

  function handleTypeChange(type: QrContentType) {
    switch (type) {
      case "url":      setContent({ type: "url", url: "" }); break;
      case "text":     setContent({ type: "text", text: "" }); break;
      case "phone":    setContent({ type: "phone", phone: "" }); break;
      case "email":    setContent({ type: "email", to: "" }); break;
      case "sms":      setContent({ type: "sms", phone: "" }); break;
      case "wifi":     setContent({ type: "wifi", ssid: "", password: "", encryption: "WPA", hidden: false }); break;
      case "vcard":    setContent({ type: "vcard", firstName: "", lastName: "" }); break;
      case "location": setContent({ type: "location", lat: 0, lng: 0 }); break;
      case "whatsapp": setContent({ type: "whatsapp", phone: "" }); break;
      case "instagram":setContent({ type: "instagram", username: "" }); break;
      case "tiktok":   setContent({ type: "tiktok", username: "" }); break;
      case "facebook": setContent({ type: "facebook", page: "" }); break;
      case "linkedin": setContent({ type: "linkedin", profile: "" }); break;
      case "app_store":  setContent({ type: "app_store", url: "" }); break;
      case "play_store": setContent({ type: "play_store", url: "" }); break;
      default:         setContent({ type: "url", url: "" });
    }
  }

  return (
    <div className="space-y-5 p-4">
      <div className="space-y-2">
        <Label>Code Name</Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My QR Code"
        />
      </div>

      <div className="space-y-2">
        <Label>Content Type</Label>
        <Select value={currentType} onValueChange={(v) => handleTypeChange(v as QrContentType)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONTENT_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Dynamic code toggle */}
      <div className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Dynamic Code</p>
            <p className="text-xs text-muted-foreground">
              Change the destination after printing. Requires Pro plan.
            </p>
          </div>
          <Switch
            checked={isDynamic}
            onCheckedChange={setIsDynamic}
          />
        </div>
        {isDynamic && (
          <div className="space-y-2">
            <Label className="text-xs">Destination URL</Label>
            <Input
              type="url"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="https://yourwebsite.com"
            />
            <p className="text-xs text-muted-foreground">
              The QR code will redirect here. You can change this later without reprinting.
            </p>
          </div>
        )}
      </div>

      {/* Content-specific fields */}
      <ContentFields />
    </div>
  );
}

function ContentFields() {
  const { content, setContent } = useEditorStore();

  switch (content.type) {
    case "url":
      return (
        <div className="space-y-2">
          <Label>URL</Label>
          <Input
            type="url"
            value={content.url}
            onChange={(e) => setContent({ type: "url", url: e.target.value })}
            placeholder="https://example.com"
          />
        </div>
      );

    case "text":
      return (
        <div className="space-y-2">
          <Label>Text</Label>
          <Input
            value={content.text}
            onChange={(e) => setContent({ type: "text", text: e.target.value })}
            placeholder="Your text here"
          />
        </div>
      );

    case "phone":
      return (
        <div className="space-y-2">
          <Label>Phone Number</Label>
          <Input
            type="tel"
            value={content.phone}
            onChange={(e) => setContent({ type: "phone", phone: e.target.value })}
            placeholder="+44 7700 900000"
          />
        </div>
      );

    case "email":
      return (
        <div className="space-y-2">
          <Label>Email Address</Label>
          <Input
            type="email"
            value={content.to}
            onChange={(e) => setContent({ ...content, to: e.target.value })}
            placeholder="hello@example.com"
          />
          <Label>Subject (optional)</Label>
          <Input
            value={content.subject ?? ""}
            onChange={(e) => setContent({ ...content, subject: e.target.value })}
            placeholder="Subject line"
          />
        </div>
      );

    case "sms":
      return (
        <div className="space-y-2">
          <Label>Phone Number</Label>
          <Input
            type="tel"
            value={content.phone}
            onChange={(e) => setContent({ ...content, phone: e.target.value })}
            placeholder="+44 7700 900000"
          />
          <Label>Message (optional)</Label>
          <Input
            value={content.message ?? ""}
            onChange={(e) => setContent({ ...content, message: e.target.value })}
            placeholder="Pre-filled message"
          />
        </div>
      );

    case "wifi":
      return (
        <div className="space-y-2">
          <Label>Network Name (SSID)</Label>
          <Input
            value={content.ssid}
            onChange={(e) => setContent({ ...content, ssid: e.target.value })}
            placeholder="MyWiFiNetwork"
          />
          <Label>Password</Label>
          <Input
            type="password"
            value={content.password}
            onChange={(e) => setContent({ ...content, password: e.target.value })}
            placeholder="WiFi password"
          />
          <Label>Encryption</Label>
          <Select
            value={content.encryption}
            onValueChange={(v) => setContent({ ...content, encryption: v as "WPA" | "WEP" | "nopass" })}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="WPA">WPA/WPA2</SelectItem>
              <SelectItem value="WEP">WEP</SelectItem>
              <SelectItem value="nopass">No Password</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );

    case "vcard":
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>First Name</Label>
              <Input
                value={content.firstName}
                onChange={(e) => setContent({ ...content, firstName: e.target.value })}
                placeholder="James"
              />
            </div>
            <div>
              <Label>Last Name</Label>
              <Input
                value={content.lastName}
                onChange={(e) => setContent({ ...content, lastName: e.target.value })}
                placeholder="Smith"
              />
            </div>
          </div>
          <Label>Phone</Label>
          <Input
            type="tel"
            value={content.phone ?? ""}
            onChange={(e) => setContent({ ...content, phone: e.target.value })}
            placeholder="+44 7700 900000"
          />
          <Label>Email</Label>
          <Input
            type="email"
            value={content.email ?? ""}
            onChange={(e) => setContent({ ...content, email: e.target.value })}
            placeholder="james@example.com"
          />
          <Label>Company</Label>
          <Input
            value={content.company ?? ""}
            onChange={(e) => setContent({ ...content, company: e.target.value })}
            placeholder="Acme Ltd"
          />
          <Label>Website</Label>
          <Input
            type="url"
            value={content.website ?? ""}
            onChange={(e) => setContent({ ...content, website: e.target.value })}
            placeholder="https://example.com"
          />
        </div>
      );

    case "location":
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Latitude</Label>
              <Input
                type="number"
                step="any"
                value={content.lat}
                onChange={(e) => setContent({ ...content, lat: parseFloat(e.target.value) })}
                placeholder="51.5074"
              />
            </div>
            <div>
              <Label>Longitude</Label>
              <Input
                type="number"
                step="any"
                value={content.lng}
                onChange={(e) => setContent({ ...content, lng: parseFloat(e.target.value) })}
                placeholder="-0.1278"
              />
            </div>
          </div>
        </div>
      );

    case "whatsapp":
      return (
        <div className="space-y-2">
          <Label>WhatsApp Number</Label>
          <Input
            type="tel"
            value={content.phone ?? ""}
            onChange={(e) => setContent({ ...content, phone: e.target.value })}
            placeholder="+44 7700 900000"
          />
          <p className="text-xs text-muted-foreground">Include country code. Scanning opens a WhatsApp chat.</p>
        </div>
      );

    case "instagram":
      return (
        <div className="space-y-2">
          <Label>Instagram Username</Label>
          <Input
            value={content.username ?? ""}
            onChange={(e) => setContent({ ...content, username: e.target.value })}
            placeholder="yourhandle"
          />
          <p className="text-xs text-muted-foreground">Without the @ symbol.</p>
        </div>
      );

    case "tiktok":
      return (
        <div className="space-y-2">
          <Label>TikTok Username</Label>
          <Input
            value={content.username ?? ""}
            onChange={(e) => setContent({ ...content, username: e.target.value })}
            placeholder="yourhandle"
          />
          <p className="text-xs text-muted-foreground">Without the @ symbol.</p>
        </div>
      );

    case "facebook":
      return (
        <div className="space-y-2">
          <Label>Facebook Page Name or ID</Label>
          <Input
            value={content.page ?? ""}
            onChange={(e) => setContent({ ...content, page: e.target.value })}
            placeholder="YourPageName"
          />
          <p className="text-xs text-muted-foreground">The part after facebook.com/</p>
        </div>
      );

    case "linkedin":
      return (
        <div className="space-y-2">
          <Label>LinkedIn Profile</Label>
          <Input
            value={content.profile ?? ""}
            onChange={(e) => setContent({ ...content, profile: e.target.value })}
            placeholder="your-name"
          />
          <p className="text-xs text-muted-foreground">The part after linkedin.com/in/</p>
        </div>
      );

    case "app_store":
      return (
        <div className="space-y-2">
          <Label>App Store URL</Label>
          <Input
            type="url"
            value={content.url}
            onChange={(e) => setContent({ ...content, url: e.target.value })}
            placeholder="https://apps.apple.com/app/..."
          />
        </div>
      );

    case "play_store":
      return (
        <div className="space-y-2">
          <Label>Google Play URL</Label>
          <Input
            type="url"
            value={content.url}
            onChange={(e) => setContent({ ...content, url: e.target.value })}
            placeholder="https://play.google.com/store/apps/..."
          />
        </div>
      );

    default:
      return null;
  }
}
