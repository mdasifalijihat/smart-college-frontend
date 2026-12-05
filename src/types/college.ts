import type { Role } from "./user.type";
export type CatalogItem = {
  id: number;
  name: string;
  code?: string;
  startsOn?: string;
  endsOn?: string;
};
export type Course = {
  id: number;
  section: string;
  teacherId: number;
  subject: CatalogItem;
  academicSession: CatalogItem;
};
export type Notification = {
  id: number;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
  noticeId: number | null;
  assignmentId: number | null;
};
export const categories = ["GENERAL", "EXAM", "ROUTINE", "URGENT"] as const;
export type Notice = {
  id: number;
  title: string;
  content: string;
  category: (typeof categories)[number];
  publishedAt: string | null;
  createdAt: string;
  departmentId: number | null;
  audienceRole: Role | null;
  attachments?: { id: number; fileName: string; fileUrl: string }[];
};
export type Assignment = {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  deadline: string;
  maxMarks: string;
  allowLate: boolean;
  attachmentUrl: string | null;
  publishedAt: string | null;
  submission?: Submission | null;
};
export type Student = { rollNumber: string; user: { name: string } };
export type Submission = {
  studentId: number;
  fileUrl: string;
  status: "ON_TIME" | "LATE";
  marks: string | null;
  feedback: string | null;
  gradedAt: string | null;
  enrollment?: { student: Student };
};
export type RosterEntry = { studentId: number; student: Student };
export type Status = "PRESENT" | "ABSENT";
export type AttendanceRecord = { studentId: number; status: Status };
export type Lesson = {
  id: number;
  heldOn: string;
  period: number;
  records: AttendanceRecord[];
};
export type Summary = {
  studentId: number;
  present: number;
  absent: number;
  classes: number;
  percentage: number | null;
};
