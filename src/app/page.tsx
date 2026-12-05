import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
const features = [
  {
    icon: Bell,
    title: "Notices",
    text: "Read announcements from your college.",
  },
  {
    icon: BookOpen,
    title: "Assignments",
    text: "Find coursework, deadlines and submission feedback.",
  },
  {
    icon: ClipboardCheck,
    title: "Attendance",
    text: "Review class records and attendance percentages.",
  },
];
export default function Home() {
  return (
    <div className="landing">
      <header className="public-nav">
        <Link className="brand" href="/">
          <span>
            <GraduationCap size={22} />
          </span>
          Campus Desk
        </Link>
        <Button asChild variant="outline">
          <Link href="/login">Sign in</Link>
        </Button>
      </header>
      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">College portal</p>
            <h1>
              Your campus,
              <br />
              in one place.
            </h1>
            <p className="hero-copy">
              Keep up with college notices, coursework and attendance in your
              personal dashboard.
            </p>
            <div className="actions">
              <Button asChild>
                <Link href="/login">
                  Open dashboard <ArrowRight size={17} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/register">Create student account</Link>
              </Button>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <GraduationCap size={150} strokeWidth={1} />
          </div>
        </section>
        <section className="feature-grid" aria-label="Portal features">
          {features.map(({ icon: Icon, title, text }) => (
            <article className="panel" key={title}>
              <span className="feature-icon">
                <Icon size={22} />
              </span>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
