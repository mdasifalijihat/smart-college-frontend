"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { motion, useReducedMotion } from "framer-motion";
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  School,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Data, Empty, Failure, Loading } from "@/components/ui/data";
import { currentUser, signOut } from "@/services/authApi";
import { useData } from "@/services/collegeApi";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Notifications, NotificationList } from "./notifications";
import { Notices } from "@/components/modules/notice/notices";
import { Assignments } from "@/components/modules/assignment/assignments";
import { Attendance } from "@/components/modules/attendance/attendance";
import { Academic } from "@/components/modules/academic/academic";
import type { Course, Notice, Notification } from "@/types/college";
import type { Role, User } from "@/types/user.type";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "notices", label: "Notice board", icon: Megaphone },
  { id: "assignments", label: "Assignments", icon: BookOpen },
  { id: "attendance", label: "Attendance", icon: ClipboardCheck },
  { id: "academic", label: "Academic setup", icon: School, admin: true },
  { id: "notifications", label: "Notifications", icon: Bell },
];
const useMenu = create<{ open: boolean; setOpen: (open: boolean) => void }>(
  (set) => ({ open: false, setOpen: (open) => set({ open }) }),
);
export function Dashboard({ role }: { role: Role }) {
  const query = useQuery({
    queryKey: ["session"],
    queryFn: ({ signal }) => currentUser(signal),
  });
  const user = query.data;
  const router = useRouter();
  useEffect(() => {
    if (user === null) router.replace("/login");
    else if (user && user.role !== role)
      router.replace("/" + user.role.toLowerCase());
  }, [user, role, router]);
  if (query.isError)
    return (
      <main className="landing">
        <Failure error={query.error} retry={query.refetch} />
      </main>
    );
  if (!user || user.role !== role)
    return (
      <main className="landing">
        <Loading />
      </main>
    );
  return <Workspace user={user} />;
}
function Workspace({ user }: { user: User }) {
  const router = useRouter();
  const client = useQueryClient();
  const search = useSearchParams();
  const { open, setOpen } = useMenu();
  const reduce = useReducedMotion();
  const list = navigation.filter(
    (item) => !item.admin || user.role === "ADMIN",
  );
  const tab = list.find((item) => item.id === search.get("tab")) ?? list[0];
  const id = Number(search.get("item"));
  const item = Number.isSafeInteger(id) && id > 0 ? id : undefined;
  const base = "/" + user.role.toLowerCase();
  async function logout() {
    try {
      await signOut();
      await client.cancelQueries();
      client.removeQueries({ queryKey: ["college"] });
      client.setQueryData(["session"], null);
      setOpen(false);
      router.replace("/login");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }
  return (
    <div className="shell">
      <aside className={cn("sidebar", open && "sidebar-open")}>
        <Link className="brand" href={base} onClick={() => setOpen(false)}>
          <span>
            <GraduationCap size={22} />
          </span>
          Campus Desk
        </Link>
        <p className="sidebar-label">Workspace</p>
        <nav aria-label="Dashboard">
          {list.map(({ id, label, icon: Icon }) => (
            <Link
              aria-current={tab.id === id ? "page" : undefined}
              className={cn("nav-item", tab.id === id && "selected")}
              href={id === "overview" ? base : base + "?tab=" + id}
              onClick={() => setOpen(false)}
              key={id}
            >
              <Icon size={19} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="side-bottom">
          <Button variant="ghost" onClick={logout}>
            <LogOut size={18} /> Sign out
          </Button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="actions">
            <Button
              className="mobile-menu"
              variant="outline"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle navigation"
            >
              <Menu size={19} />
            </Button>
            <span className="topbar-title">{tab.label}</span>
          </div>
          <div className="actions">
            <Notifications base={base} />
            <div className="account">
              <span className="avatar">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <strong>{user.name}</strong>
                <small>{user.role.toLowerCase()}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="dashboard-main">
          <motion.div
            key={tab.id + ":" + (item ?? "")}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            {tab.id === "overview" ? (
              <Overview user={user} base={base} />
            ) : (
              <>
                <p className="eyebrow">{user.role.toLowerCase()} workspace</p>
                <h1 className="page-title">{tab.label}</h1>
                {tab.id === "notices" && (
                  <Notices role={user.role} item={item} base={base} />
                )}
                {tab.id === "assignments" && (
                  <Assignments role={user.role} item={item} base={base} />
                )}
                {tab.id === "attendance" && <Attendance user={user} />}
                {tab.id === "academic" && <Academic />}
                {tab.id === "notifications" && <NotificationList base={base} />}
              </>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
function Overview({ user, base }: { user: User; base: string }) {
  const courses = useData<Course[]>("/academic/courses");
  const notices = useData<Notice[]>("/notices");
  const notifications = useData<Notification[]>("/notifications");
  const stats = [
    {
      label: "Courses",
      value: courses.data?.length,
      icon: BookOpen,
      tab: "assignments",
    },
    {
      label: "Notices",
      value: notices.data?.length,
      icon: Megaphone,
      tab: "notices",
    },
    {
      label: "Unread notifications",
      value: notifications.data?.filter((item) => !item.readAt).length,
      icon: Bell,
      tab: "notifications",
    },
  ];
  return (
    <>
      <section className="welcome">
        <div>
          <p className="eyebrow">{user.role.toLowerCase()} workspace</p>
          <h1>Welcome, {user.name}.</h1>
          <p>See what’s happening across your courses and college.</p>
        </div>
        <GraduationCap size={92} strokeWidth={1.2} aria-hidden="true" />
      </section>
      <div className="feature-grid">
        {stats.map(({ label, value, icon: Icon, tab }) => (
          <Link className="panel stat" key={tab} href={base + "?tab=" + tab}>
            <span className="feature-icon">
              <Icon size={20} />
            </span>
            <strong>{value ?? "—"}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <section className="stack">
        <h2>Your courses</h2>
        <Data query={courses}>
          {(items) =>
            items.length ? (
              <div className="feature-grid">
                {items.map((course) => (
                  <article className="panel" key={course.id}>
                    <span className="badge">{course.subject.code}</span>
                    <h3>{course.subject.name}</h3>
                    <p>
                      {course.academicSession.name} · Section {course.section}
                    </p>
                    <Button asChild variant="outline">
                      <Link
                        href={base + "?tab=assignments&course=" + course.id}
                      >
                        View assignments
                      </Link>
                    </Button>
                  </article>
                ))}
              </div>
            ) : (
              <Empty>
                {user.role === "ADMIN"
                  ? "Create a course in Academic setup."
                  : "Your courses will appear here when assigned by the college."}
              </Empty>
            )
          }
        </Data>
      </section>
    </>
  );
}
