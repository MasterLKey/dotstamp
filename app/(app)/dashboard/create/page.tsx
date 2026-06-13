import { QrEditor } from "@/components/editor/QrEditor";

export default function CreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create QR Code</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Design your code, then download or save it to your dashboard.
        </p>
      </div>
      <QrEditor />
    </div>
  );
}
