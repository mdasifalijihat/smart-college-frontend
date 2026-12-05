"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Data, Empty } from "@/components/ui/data";
import { ResourceForm } from "@/components/ui/resource-form";
import { RecordActions } from "@/components/ui/record-actions";
import { FileLink } from "@/components/ui/file-link";
import { CoursePicker } from "@/components/shared/course-picker";
import { useData, useSave } from "@/services/collegeApi";
import { dateTime, localDateTime, safeFile } from "@/lib/utils";
import { toast } from "sonner";
import type { Role } from "@/types/user.type";
import type { Assignment, Submission } from "@/types/college";
export function Assignments({
  role,
  item,
  base,
}: {
  role: Role;
  item?: number;
  base: string;
}) {
  return item ? (
    <AssignmentDetail id={item} base={base} role={role} />
  ) : (
    <CoursePicker>
      {(course) => (
        <AssignmentList courseId={course.id} role={role} base={base} />
      )}
    </CoursePicker>
  );
}
function AssignmentList({
  courseId,
  role,
  base,
}: {
  courseId: number;
  role: Role;
  base: string;
}) {
  const query = useData<Assignment[]>("/assignments?courseId=" + courseId);
  return (
    <div className="stack">
      {role === "TEACHER" && (
        <details className="panel">
          <summary>Create assignment</summary>
          <AssignmentEditor courseId={courseId} />
        </details>
      )}
      <Data query={query}>
        {(items) =>
          items.length ? (
            <div className="feature-grid">
              {items.map((item) => (
                <article className="panel" key={item.id}>
                  <span
                    className={item.publishedAt ? "badge" : "badge badge-draft"}
                  >
                    {item.publishedAt ? "Published" : "Draft"}
                  </span>
                  <h2>{item.title}</h2>
                  <p>Due {dateTime(item.deadline)}</p>
                  <Button variant="outline" asChild>
                    <Link href={`${base}?tab=assignments&item=${item.id}`}>
                      View assignment
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <Empty>No assignments for this course.</Empty>
          )
        }
      </Data>
    </div>
  );
}
function AssignmentDetail({
  id,
  base,
  role,
}: {
  id: number;
  base: string;
  role: Role;
}) {
  const path = "/assignments/" + id;
  const query = useData<Assignment>(path);
  return (
    <div className="stack">
      <Button variant="outline" asChild>
        <Link
          href={
            base +
            "?tab=assignments" +
            (query.data ? "&course=" + query.data.courseId : "")
          }
        >
          Back to assignments
        </Link>
      </Button>
      <Data query={query}>
        {(item) => (
          <>
            <article className="panel">
              <h2>{item.title}</h2>
              <p>
                Due {dateTime(item.deadline)} · {item.maxMarks} marks ·{" "}
                {item.allowLate
                  ? "Late submissions accepted"
                  : "Late submissions closed"}
              </p>
              {item.description && (
                <p className="preserve">{item.description}</p>
              )}
              {item.attachmentUrl && (
                <FileLink url={item.attachmentUrl}>
                  Assignment attachment
                </FileLink>
              )}
            </article>
            {role === "STUDENT" ? (
              <SubmitAssignment item={item} />
            ) : (
              <>
                <Submissions item={item} canGrade={role === "TEACHER"} />
                {role === "TEACHER" && (
                  <>
                    <details className="panel">
                      <summary>Edit assignment</summary>
                      <AssignmentEditor
                        key={JSON.stringify(item)}
                        courseId={item.courseId}
                        item={item}
                      />
                    </details>
                    <RecordActions
                      back={base + "?tab=assignments&course=" + item.courseId}
                      path={path}
                      title={item.title}
                      published={!!item.publishedAt}
                    />
                  </>
                )}
              </>
            )}
          </>
        )}
      </Data>
    </div>
  );
}
function checkedLink(value: string) {
  const href = safeFile(value);
  if (!href) {
    const message = "Enter a valid HTTP or HTTPS file URL.";
    toast.error(message);
    throw new Error(message);
  }
  return href;
}
function AssignmentEditor({
  courseId,
  item,
}: {
  courseId: number;
  item?: Assignment;
}) {
  const save = useSave();
  return (
    <ResourceForm
      label={item ? "Save assignment" : "Create draft"}
      fields={[
        { name: "title", label: "Title", initial: item?.title, maxLength: 200 },
        {
          name: "description",
          label: "Instructions",
          type: "textarea",
          optional: true,
          initial: item?.description ?? "",
          maxLength: 20000,
        },
        {
          name: "deadline",
          label: "Deadline (local time)",
          type: "datetime-local",
          initial: item ? localDateTime(new Date(item.deadline)) : undefined,
        },
        {
          name: "maxMarks",
          label: "Maximum marks",
          type: "number",
          initial: item?.maxMarks ?? "100",
          min: 0.01,
          max: 99999.99,
          step: 0.01,
        },
        {
          name: "allowLate",
          label: "Allow late submissions",
          initial: item?.allowLate ? "yes" : "no",
          options: [
            { value: "no", label: "No" },
            { value: "yes", label: "Yes" },
          ],
        },
        {
          name: "attachmentUrl",
          label: "Attachment URL",
          type: "url",
          optional: true,
          initial: item?.attachmentUrl ?? "",
        },
      ]}
      onSubmit={(values) =>
        save.mutateAsync({
          method: item ? "patch" : "post",
          path: item ? "/assignments/" + item.id : "/assignments",
          data: {
            ...(!item && { courseId }),
            title: values.title,
            description: values.description.trim() || null,
            deadline: new Date(values.deadline).toISOString(),
            maxMarks: Number(values.maxMarks),
            allowLate: values.allowLate === "yes",
            attachmentUrl: values.attachmentUrl
              ? checkedLink(values.attachmentUrl)
              : null,
          },
        })
      }
    />
  );
}
function SubmitAssignment({ item }: { item: Assignment }) {
  const save = useSave();
  const submission = item.submission;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const closed = !item.allowLate && now > new Date(item.deadline).getTime();
  return (
    <section className="panel">
      <h2>Your submission</h2>
      {submission && (
        <>
          <SubmissionInfo submission={submission} max={item.maxMarks} />
        </>
      )}
      {submission?.gradedAt ? (
        <p>This submission has been graded.</p>
      ) : closed ? (
        <p>The deadline has passed.</p>
      ) : (
        <ResourceForm
          key={submission?.fileUrl ?? ""}
          label={submission ? "Replace submission" : "Submit assignment"}
          fields={[
            {
              name: "fileUrl",
              label: "File URL",
              type: "url",
              initial: submission?.fileUrl,
            },
          ]}
          onSubmit={(values) =>
            save.mutateAsync({
              method: "put",
              path: `/assignments/${item.id}/submission`,
              data: { fileUrl: checkedLink(values.fileUrl) },
            })
          }
        />
      )}
    </section>
  );
}
function SubmissionInfo({
  submission,
  max,
}: {
  submission: Submission;
  max: string;
}) {
  return (
    <div>
      <p>
        <FileLink url={submission.fileUrl}>Open submitted file</FileLink> ·{" "}
        {submission.status === "LATE" ? "Late" : "On time"}
      </p>
      {submission.marks != null && (
        <p>
          Grade {submission.marks} / {max}
        </p>
      )}
      {submission.feedback && <p className="preserve">{submission.feedback}</p>}
    </div>
  );
}
function Submissions({
  item,
  canGrade,
}: {
  item: Assignment;
  canGrade: boolean;
}) {
  const query = useData<Submission[]>(`/assignments/${item.id}/submissions`);
  const save = useSave();
  return (
    <section className="stack">
      <h2>Student submissions</h2>
      <Data query={query}>
        {(items) =>
          items.length ? (
            items.map((submission) => (
              <article className="panel" key={submission.studentId}>
                <h3>
                  {submission.enrollment?.student.user.name ??
                    `Student #${submission.studentId}`}
                </h3>
                <SubmissionInfo submission={submission} max={item.maxMarks} />
                {canGrade && (
                  <details>
                    <summary>
                      {submission.gradedAt
                        ? "Update grade"
                        : "Grade submission"}
                    </summary>
                    <ResourceForm
                      key={JSON.stringify(submission)}
                      label="Save grade"
                      fields={[
                        {
                          name: "marks",
                          label: "Marks",
                          type: "number",
                          initial: submission.marks ?? "",
                          min: 0,
                          max: Number(item.maxMarks),
                          step: 0.01,
                        },
                        {
                          name: "feedback",
                          label: "Feedback",
                          type: "textarea",
                          optional: true,
                          initial: submission.feedback ?? "",
                          maxLength: 10000,
                        },
                      ]}
                      onSubmit={(values) =>
                        save.mutateAsync({
                          method: "patch",
                          path: `/assignments/${item.id}/submissions/${submission.studentId}`,
                          data: {
                            marks: Number(values.marks),
                            feedback: values.feedback.trim() || null,
                          },
                        })
                      }
                    />
                  </details>
                )}
              </article>
            ))
          ) : (
            <Empty>No students have submitted this assignment.</Empty>
          )
        }
      </Data>
    </section>
  );
}
