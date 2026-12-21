import "../operate/operate.css";

export default function RitrovaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="operate">{children}</div>;
}
