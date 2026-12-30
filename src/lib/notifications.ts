export const NOTIFICATION_CATEGORIES = ["Exam", "Fee", "Attendance", "General"] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export interface StudentNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

/** Derives a display category from notification copy (stored rows have no category column). */
export function categorizeNotification(notification: Pick<StudentNotification, "title" | "message">): NotificationCategory {
  const text = `${notification.title} ${notification.message}`.toLowerCase();
  if (/exam|hall ticket|mid|semester/.test(text)) return "Exam";
  if (/fee|receipt|reimbursement|pay/.test(text)) return "Fee";
  if (/attendance|absent|present|shortage/.test(text)) return "Attendance";
  return "General";
}

export function unreadCount(notifications: Array<Pick<StudentNotification, "read">>): number {
  return notifications.filter((n) => !n.read).length;
}

export function filterNotifications<T extends Pick<StudentNotification, "title" | "message">>(items: T[], category: string): T[] {
  if (category === "all") return items;
  return items.filter((i) => categorizeNotification(i) === category);
}
