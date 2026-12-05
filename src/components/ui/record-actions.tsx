"use client";
import { useRouter } from "next/navigation";
import { Button } from "./button";
import { useSave } from "@/services/collegeApi";
export function RecordActions({
  path,
  published,
  title,
  back,
}: {
  path: string;
  published: boolean;
  title: string;
  back: string;
}) {
  const save = useSave();
  const router = useRouter();
  return (
    <div className="actions">
      {!published && (
        <Button
          disabled={save.isPending}
          onClick={() =>
            save.mutate({ method: "post", path: path + "/publish" })
          }
        >
          Publish
        </Button>
      )}
      <Button
        variant="danger"
        disabled={save.isPending}
        onClick={() => {
          if (window.confirm(`Delete “${title}”?`))
            save.mutate(
              { method: "delete", path },
              { onSuccess: () => router.replace(back) },
            );
        }}
      >
        Delete
      </Button>
    </div>
  );
}
