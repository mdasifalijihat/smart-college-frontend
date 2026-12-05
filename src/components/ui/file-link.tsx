import { ExternalLink } from "lucide-react";
import { safeFile } from "@/lib/utils";
export function FileLink({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  const href = safeFile(url);
  return href ? (
    <a
      className="file-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ExternalLink size={15} />
    </a>
  ) : null;
}
