import { Suspense } from "react";
import { Loading } from "@/components/ui/data";
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}
