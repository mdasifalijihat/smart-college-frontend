"use client";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Data, Empty } from "@/components/ui/data";
import { useData } from "@/services/collegeApi";
import type { Course } from "@/types/college";
export function CoursePicker({
  children,
}: {
  children: (course: Course) => ReactNode;
}) {
  const query = useData<Course[]>("/academic/courses");
  const fromUrl = Number(useSearchParams().get("course"));
  const [id, setId] = useState<number>();
  return (
    <Data query={query}>
      {(courses) => {
        const course =
          courses.find((item) => item.id === (id ?? fromUrl)) ?? courses[0];
        if (!course)
          return <Empty>No courses are available for your account yet.</Empty>;
        return (
          <div className="stack">
            <label className="field course-picker">
              <span>Course</span>
              <select
                value={course.id}
                onChange={(event) => setId(Number(event.target.value))}
              >
                {courses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.subject.code} · {item.subject.name} ·{" "}
                    {item.academicSession.name} · {item.section}
                  </option>
                ))}
              </select>
            </label>
            <div className="stack" key={course.id}>
              {children(course)}
            </div>
          </div>
        );
      }}
    </Data>
  );
}
