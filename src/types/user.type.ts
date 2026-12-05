export type Role = "ADMIN" | "TEACHER" | "STUDENT";
export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  teacherProfile: object | null;
  studentProfile: object | null;
};
