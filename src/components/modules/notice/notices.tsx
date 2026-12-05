"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Data, Empty } from "@/components/ui/data";
import { RecordActions } from "@/components/ui/record-actions";
import { FileLink } from "@/components/ui/file-link";
import { ResourceForm } from "@/components/ui/resource-form";
import { useData, useSave } from "@/services/collegeApi";
import { dateTime } from "@/lib/utils";
import { categories, type CatalogItem, type Notice } from "@/types/college";
import type { Role } from "@/types/user.type";
export function Notices({
  role,
  item,
  base,
}: {
  role: Role;
  item?: number;
  base: string;
}) {
  return item ? (
    <NoticeDetail id={item} base={base} role={role} />
  ) : (
    <NoticeList base={base} role={role} />
  );
}
function NoticeList({ base, role }: { base: string; role: Role }) {
  const query = useData<Notice[]>("/notices");
  return (
    <div className="stack">
      {role === "ADMIN" && (
        <details className="panel">
          <summary>Create notice</summary>
          <NoticeEditor />
        </details>
      )}
      <Data query={query}>
        {(items) =>
          items.length ? (
            <div className="feature-grid">
              {items.map((notice) => (
                <article className="panel" key={notice.id}>
                  <NoticeBadges notice={notice} />
                  <h2>{notice.title}</h2>
                  <p className="excerpt">{notice.content}</p>
                  <Button asChild variant="outline">
                    <Link href={`${base}?tab=notices&item=${notice.id}`}>
                      Read notice
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <Empty>No notices are available.</Empty>
          )
        }
      </Data>
    </div>
  );
}
function NoticeBadges({ notice }: { notice: Notice }) {
  return (
    <div className="actions">
      <span className="badge">{notice.category.toLowerCase()}</span>
      {!notice.publishedAt && <span className="badge badge-draft">Draft</span>}
    </div>
  );
}
function NoticeDetail({
  id,
  base,
  role,
}: {
  id: number;
  base: string;
  role: Role;
}) {
  const query = useData<Notice>("/notices/" + id);
  return (
    <div className="stack">
      <Button asChild variant="outline">
        <Link href={base + "?tab=notices"}>Back to notices</Link>
      </Button>
      <Data query={query}>
        {(notice) => (
          <>
            <article className="panel">
              <NoticeBadges notice={notice} />
              <h2>{notice.title}</h2>
              <p className="muted">
                {dateTime(notice.publishedAt ?? notice.createdAt)}
              </p>
              <p className="preserve">{notice.content}</p>
              {notice.attachments?.map((file) => (
                <p key={file.id}>
                  <FileLink url={file.fileUrl}>{file.fileName}</FileLink>
                </p>
              ))}
            </article>
            {role === "ADMIN" && (
              <>
                <details className="panel">
                  <summary>Edit notice</summary>
                  <NoticeEditor key={JSON.stringify(notice)} notice={notice} />
                </details>
                <RecordActions
                  back={base + "?tab=notices"}
                  path={"/notices/" + id}
                  title={notice.title}
                  published={!!notice.publishedAt}
                />
              </>
            )}
          </>
        )}
      </Data>
    </div>
  );
}
function NoticeEditor({ notice }: { notice?: Notice }) {
  const departments = useData<CatalogItem[]>("/academic/departments");
  const save = useSave();
  return (
    <Data query={departments}>
      {(items) => (
        <ResourceForm
          label={notice ? "Save notice" : "Create draft"}
          pending={save.isPending}
          fields={[
            {
              name: "title",
              label: "Title",
              initial: notice?.title,
              maxLength: 200,
            },
            {
              name: "content",
              label: "Message",
              type: "textarea",
              initial: notice?.content,
              maxLength: 20000,
            },
            {
              name: "category",
              label: "Category",
              initial: notice?.category ?? "GENERAL",
              options: categories.map((value) => ({
                value,
                label: value.toLowerCase(),
              })),
            },
            {
              name: "departmentId",
              label: "Department",
              optional: true,
              initial: notice?.departmentId?.toString(),
              options: items.map((x) => ({
                value: String(x.id),
                label: x.name,
              })),
            },
            {
              name: "audienceRole",
              label: "Audience",
              optional: true,
              initial: notice?.audienceRole ?? "",
              options: ["ADMIN", "TEACHER", "STUDENT"].map((value) => ({
                value,
                label: value.toLowerCase(),
              })),
            },
          ]}
          onSubmit={(values) =>
            save.mutateAsync({
              method: notice ? "patch" : "post",
              path: notice ? "/notices/" + notice.id : "/notices",
              data: {
                ...values,
                departmentId: Number(values.departmentId) || null,
                audienceRole: values.audienceRole || null,
              },
            })
          }
        />
      )}
    </Data>
  );
}
