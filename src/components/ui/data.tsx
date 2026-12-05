"use client";
import type { ReactNode } from "react";
import Skeleton from "react-loading-skeleton";
import { CircleAlert, Inbox } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { Button } from "./button";
export function Loading() {
  return (
    <div className="panel" role="status" aria-label="Loading">
      <Skeleton count={4} height={28} />
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Inbox size={24} />
      <p>{children}</p>
    </div>
  );
}
export function Failure({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => unknown;
}) {
  return (
    <div className="empty" role="alert">
      <CircleAlert size={24} />
      <p>{errorMessage(error)}</p>
      {retry && (
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}
export function Data<T>({
  query,
  children,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    error: unknown;
    data: T | undefined;
    refetch: () => unknown;
  };
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <Loading />;
  if (query.isError || query.data === undefined)
    return <Failure error={query.error} retry={query.refetch} />;
  return children(query.data);
}
