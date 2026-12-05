"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Data, Empty } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import { useData, useSave } from "@/services/collegeApi";
import { dateTime } from "@/lib/utils";
import type { Notification } from "@/types/college";
export function Notifications({ base }: { base: string }) {
  const query = useData<Notification[]>("/notifications");
  const unread = query.data?.filter((item) => !item.readAt).length ?? 0;
  return (
    <Button asChild variant="outline">
      <Link
        href={base + "?tab=notifications"}
        aria-label={`Notifications, ${unread} unread`}
      >
        <Bell size={18} />
        {unread > 0 && <span className="badge">{unread}</span>}
      </Link>
    </Button>
  );
}
export function NotificationList({ base }: { base: string }) {
  const query = useData<Notification[]>("/notifications");
  const save = useSave();
  return (
    <Data query={query}>
      {(items) =>
        items.length ? (
          <div className="stack">
            {items.map((item) => (
              <article className="panel" key={item.id}>
                <div className="row">
                  <h3>{item.title}</h3>
                  {!item.readAt && <span className="badge">Unread</span>}
                </div>
                <p>{item.message}</p>
                <p className="muted">{dateTime(item.createdAt)}</p>
                <div className="actions">
                  {item.noticeId && (
                    <Button asChild variant="outline">
                      <Link href={`${base}?tab=notices&item=${item.noticeId}`}>
                        Open notice
                      </Link>
                    </Button>
                  )}
                  {item.assignmentId && (
                    <Button asChild variant="outline">
                      <Link
                        href={`${base}?tab=assignments&item=${item.assignmentId}`}
                      >
                        Open assignment
                      </Link>
                    </Button>
                  )}
                  {!item.readAt && (
                    <Button
                      variant="ghost"
                      disabled={save.isPending}
                      onClick={() =>
                        save.mutate({
                          method: "patch",
                          path: `/notifications/${item.id}/read`,
                        })
                      }
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty>You have no notifications yet.</Empty>
        )
      }
    </Data>
  );
}
