import type { Metadata } from "next";
import "react-loading-skeleton/dist/skeleton.css";
import "./globals.css";
import { Providers } from "@/components/shared/providers";
export const metadata: Metadata = {
  title: { default: "Campus Desk", template: "%s · Campus Desk" },
  description: "College notices, assignments and attendance.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
