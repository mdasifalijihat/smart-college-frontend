"use client";
import { useState } from "react";
import { CoursePicker } from "@/components/shared/course-picker";
import { Data, Empty } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import { useData, useSave } from "@/services/collegeApi";
import { localDateTime } from "@/lib/utils";
import type { User } from "@/types/user.type";
import type { Lesson, RosterEntry, Status, Summary } from "@/types/college";
export function Attendance({ user }: { user: User }) {
  return (
    <CoursePicker>
      {(course) => <CourseAttendance id={course.id} user={user} />}
    </CoursePicker>
  );
}
function CourseAttendance({ id, user }: { id: number; user: User }) {
  const path = "/attendance/" + id;
  const summary = useData<Summary[]>(path + "/summary");
  const lessons = useData<Lesson[]>(path + "/classes");
  return (
    <>
      <section className="stack">
        <h2>Attendance summary</h2>
        <Data query={summary}>
          {(items) =>
            items.some((item) => item.classes > 0) ? (
              <div className="feature-grid">
                {items.map((item) => (
                  <article className="panel" key={item.studentId}>
                    <h3>
                      {user.role === "STUDENT"
                        ? "Your attendance"
                        : `Student #${item.studentId}`}
                    </h3>
                    <strong className="percentage">
                      {item.percentage === null ? "—" : item.percentage + "%"}
                    </strong>
                    {item.percentage !== null && (
                      <progress
                        aria-label="Attendance percentage"
                        max={100}
                        value={item.percentage}
                      />
                    )}
                    <p>
                      {item.present} present · {item.absent} absent ·{" "}
                      {item.classes} recorded
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <Empty>No attendance has been recorded for this course.</Empty>
            )
          }
        </Data>
      </section>
      <Data query={lessons}>
        {(items) => (
          <>
            {user.role === "TEACHER" && (
              <AttendanceEditor courseId={id} lessons={items} />
            )}
            <section className="stack">
              <h2>Class history</h2>
              {items.length ? (
                <div className="panel table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Period</th>
                        <th>
                          {user.role === "STUDENT"
                            ? "Status"
                            : "Present / recorded"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.heldOn.slice(0, 10)}</td>
                          <td>{item.period}</td>
                          <td>
                            {user.role === "STUDENT"
                              ? item.records[0]?.status.toLowerCase()
                              : `${item.records.filter((record) => record.status === "PRESENT").length} / ${item.records.length}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty>No class history yet.</Empty>
              )}
            </section>
          </>
        )}
      </Data>
    </>
  );
}
function AttendanceEditor({
  courseId,
  lessons,
}: {
  courseId: number;
  lessons: Lesson[];
}) {
  const roster = useData<RosterEntry[]>(`/academic/courses/${courseId}/roster`);
  const [heldOn, setDate] = useState(() => localDateTime().slice(0, 10));
  const [period, setPeriod] = useState("1");
  const [drafts, setDrafts] = useState<Record<string, Record<number, Status>>>(
    {},
  );
  const save = useSave();
  const key = heldOn + ":" + period;
  const lesson = lessons.find(
    (item) =>
      item.heldOn.slice(0, 10) === heldOn && item.period === Number(period),
  );
  const existing = Object.fromEntries(
    lesson?.records.map((record) => [record.studentId, record.status]) ?? [],
  );
  return (
    <section className="panel">
      <h2>Mark or correct attendance</h2>
      <Data query={roster}>
        {(students) =>
          students.length ? (
            <form
              className="form"
              onSubmit={async (event) => {
                event.preventDefault();
                try {
                  await save.mutateAsync({
                    method: "put",
                    path: `/attendance/${courseId}/classes`,
                    data: {
                      heldOn,
                      period: Number(period),
                      records: students.map(({ studentId }) => ({
                        studentId,
                        status: drafts[key]?.[studentId] ?? existing[studentId],
                      })),
                    },
                  });
                  setDrafts((current) =>
                    Object.fromEntries(
                      Object.entries(current).filter(
                        ([draftKey]) => draftKey !== key,
                      ),
                    ),
                  );
                } catch {
                  /* The mutation displays the error. */
                }
              }}
            >
              <div className="form-grid">
                <label className="field">
                  Class date
                  <input
                    required
                    type="date"
                    value={heldOn}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </label>
                <label className="field">
                  Period
                  <input
                    required
                    type="number"
                    min={1}
                    max={2147483647}
                    value={period}
                    onChange={(event) => setPeriod(event.target.value)}
                  />
                </label>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(({ studentId, student }) => (
                      <tr key={studentId}>
                        <td>{student.user.name}</td>
                        <td>{student.rollNumber}</td>
                        <td>
                          <select
                            required
                            aria-label={`Status for ${student.user.name}`}
                            value={
                              drafts[key]?.[studentId] ??
                              existing[studentId] ??
                              ""
                            }
                            onChange={(event) => {
                              const status = event.target.value as Status;
                              setDrafts((current) => ({
                                ...current,
                                [key]: { ...current[key], [studentId]: status },
                              }));
                            }}
                          >
                            <option value="">Select status</option>
                            <option value="PRESENT">Present</option>
                            <option value="ABSENT">Absent</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button disabled={save.isPending} type="submit">
                {save.isPending ? "Saving…" : "Save attendance"}
              </Button>
            </form>
          ) : (
            <Empty>No enrolled students in this course.</Empty>
          )
        }
      </Data>
    </section>
  );
}
