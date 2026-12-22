import type { Viewport } from "next";
import "../operate/operate.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function ColetteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="operate">{children}</div>;
}
