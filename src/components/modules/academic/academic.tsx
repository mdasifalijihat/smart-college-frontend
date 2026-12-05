"use client";
import { useState } from "react";
import { ResourceForm, type Field } from "@/components/ui/resource-form";
import { Data, Empty, Failure } from "@/components/ui/data";
import { useData, useSave } from "@/services/collegeApi";
import { api } from "@/lib/api";
import { CoursePicker } from "@/components/shared/course-picker";
import type { CatalogItem, Course, RosterEntry } from "@/types/college";
import type { User } from "@/types/user.type";
const number = (name: string, label: string): Field => ({
  name,
  label,
  type: "number",
  min: 1,
  max: 2147483647,
  step: 1,
});
const select = (name: string, label: string, items: CatalogItem[]): Field => ({
  name,
  label,
  options: items.map((item) => ({
    value: String(item.id),
    label: item.code ? item.code + " · " + item.name : item.name,
  })),
});
const named: Field[] = [
  { name: "code", label: "Code", maxLength: 30 },
  { name: "name", label: "Name", maxLength: 200 },
];
export function Academic() {
  const departments = useData<CatalogItem[]>("/academic/departments");
  const sessions = useData<CatalogItem[]>("/academic/sessions");
  const subjects = useData<CatalogItem[]>("/academic/subjects");
  return (
    <div className="stack">
      <Data query={departments}>
        {(departmentList) => (
          <Data query={sessions}>
            {(sessionList) => (
              <Data query={subjects}>
                {(subjectList) => (
                  <>
                    <div className="feature-grid">
                      <Catalog
                        title="Departments"
                        path="/academic/departments"
                        items={departmentList}
                        fields={named}
                      />
                      <Catalog
                        title="Academic sessions"
                        path="/academic/sessions"
                        items={sessionList}
                        fields={[
                          { name: "name", label: "Name", maxLength: 100 },
                          { name: "startsOn", label: "Starts", type: "date" },
                          { name: "endsOn", label: "Ends", type: "date" },
                        ]}
                      />
                      <Catalog
                        title="Subjects"
                        path="/academic/subjects"
                        items={subjectList}
                        fields={[
                          ...named,
                          select("departmentId", "Department", departmentList),
                          number("semester", "Semester"),
                        ]}
                        numeric={["departmentId", "semester"]}
                      />
                    </div>
                    <Accounts
                      departments={departmentList}
                      sessions={sessionList}
                    />
                    <section className="panel">
                      <h2>Course offerings</h2>
                      <details>
                        <summary>Create course</summary>
                        <SaveForm
                          path="/academic/courses"
                          fields={[
                            select("subjectId", "Subject", subjectList),
                            select(
                              "academicSessionId",
                              "Academic session",
                              sessionList,
                            ),
                            number("teacherId", "Teacher account ID"),
                            {
                              name: "section",
                              label: "Section",
                              initial: "A",
                              maxLength: 30,
                            },
                          ]}
                          numeric={[
                            "subjectId",
                            "academicSessionId",
                            "teacherId",
                          ]}
                          label="Create course"
                        />
                      </details>
                      <CoursePicker>
                        {(course) => <Roster course={course} />}
                      </CoursePicker>
                    </section>
                  </>
                )}
              </Data>
            )}
          </Data>
        )}
      </Data>
    </div>
  );
}
function Catalog({
  title,
  path,
  items,
  fields,
  numeric = [],
}: {
  title: string;
  path: string;
  items: CatalogItem[];
  fields: Field[];
  numeric?: string[];
}) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {items.length ? (
        <ul className="catalog">
          {items.map((item) => (
            <li key={item.id}>
              {item.code && <span className="badge">{item.code}</span>}{" "}
              {item.name}
              {item.startsOn && (
                <small>
                  {" "}
                  {item.startsOn.slice(0, 10)} to {item.endsOn?.slice(0, 10)}
                </small>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No entries yet.</p>
      )}
      <details>
        <summary>Add entry</summary>
        <SaveForm
          path={path}
          fields={fields}
          numeric={numeric}
          label="Add entry"
        />
      </details>
    </section>
  );
}
function SaveForm({
  path,
  fields,
  numeric = [],
  method = "post",
  label,
}: {
  path: string | ((values: Record<string, string>) => string);
  fields: Field[];
  numeric?: string[];
  method?: "post" | "put" | "patch";
  label: string;
}) {
  const save = useSave();
  return (
    <ResourceForm
      label={label}
      fields={fields}
      onSubmit={(values) =>
        save.mutateAsync({
          method,
          path: typeof path === "function" ? path(values) : path,
          data:
            typeof path === "function"
              ? undefined
              : Object.fromEntries(
                  Object.entries(values).map(([name, value]) => [
                    name,
                    numeric.includes(name)
                      ? Number(value)
                      : value.trim() || null,
                  ]),
                ),
        })
      }
    />
  );
}
function Accounts({
  departments,
  sessions,
}: {
  departments: CatalogItem[];
  sessions: CatalogItem[];
}) {
  const [account, setAccount] = useState<User>();
  const [error, setError] = useState<unknown>();
  const [profile, setProfile] = useState("student");
  return (
    <section className="panel">
      <h2>Account profiles</h2>
      <ResourceForm
        fields={[{ name: "email", label: "Account email", type: "email" }]}
        label="Find account"
        onSubmit={async ({ email }) => {
          setError(undefined);
          setAccount(undefined);
          try {
            const user = await api<User>(
              "/users?email=" + encodeURIComponent(email),
            );
            setAccount(user);
            setProfile(user.role === "TEACHER" ? "teacher" : "student");
          } catch (error) {
            setError(error);
            throw error;
          }
        }}
      />
      {error != null && <Failure error={error} />}
      {account && (
        <div className="stack profile">
          <p>
            <strong>{account.name}</strong> · {account.email} · ID {account.id}{" "}
            · {account.role.toLowerCase()}
          </p>
          {account.role === "ADMIN" ? null : (
            <>
              <label className="field">
                Profile type
                <select
                  value={profile}
                  onChange={(event) => setProfile(event.target.value)}
                >
                  {account.role === "STUDENT" && (
                    <option value="student">Student</option>
                  )}
                  {!account.studentProfile && (
                    <option value="teacher">Teacher</option>
                  )}
                </select>
              </label>
              <SaveForm
                key={account.id + ":" + profile}
                path={`/users/${account.id}/${profile}-profile`}
                method="put"
                label="Save profile"
                numeric={["departmentId", "academicSessionId"]}
                fields={[
                  select("departmentId", "Department", departments),
                  ...(profile === "teacher"
                    ? [
                        {
                          name: "employeeCode",
                          label: "Employee code",
                          maxLength: 60,
                        },
                        {
                          name: "designation",
                          label: "Designation",
                          optional: true,
                          maxLength: 120,
                        },
                      ]
                    : [
                        select(
                          "academicSessionId",
                          "Academic session",
                          sessions,
                        ),
                        {
                          name: "rollNumber",
                          label: "Roll number",
                          maxLength: 40,
                        },
                        {
                          name: "registrationNumber",
                          label: "Registration number",
                          maxLength: 60,
                        },
                      ]),
                ]}
              />
            </>
          )}
        </div>
      )}
    </section>
  );
}
function Roster({ course }: { course: Course }) {
  const query = useData<RosterEntry[]>(`/academic/courses/${course.id}/roster`);
  return (
    <div className="stack">
      <details>
        <summary>Change teacher</summary>
        <SaveForm
          path={`/academic/courses/${course.id}/teacher`}
          fields={[
            {
              ...number("teacherId", "Teacher account ID"),
              initial: String(course.teacherId),
            },
          ]}
          numeric={["teacherId"]}
          method="patch"
          label="Assign teacher"
        />
      </details>
      <details>
        <summary>Enroll student</summary>
        <SaveForm
          path={(values) =>
            `/academic/courses/${course.id}/enrollments/${Number(values.studentId)}`
          }
          fields={[number("studentId", "Student account ID")]}
          method="put"
          label="Enroll student"
        />
      </details>
      <Data query={query}>
        {(items) =>
          items.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Roll</th>
                    <th>Account ID</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.studentId}>
                      <td>{item.student.user.name}</td>
                      <td>{item.student.rollNumber}</td>
                      <td>{item.studentId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>No students enrolled in this course.</Empty>
          )
        }
      </Data>
    </div>
  );
}
