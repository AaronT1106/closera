export function localDate(value = new Date()): string {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}
export function offsetDate(days: number, base = new Date()): string {
  const result = new Date(base);
  result.setDate(result.getDate() + days);
  return localDate(result);
}
export function reminderUrgency(dueDate: string, today = localDate()) {
  return dueDate < today
    ? "Overdue"
    : dueDate === today
      ? "Due today"
      : "Upcoming";
}

export function deadlineUrgency(
  dueDate: string,
  complete: boolean,
  today = localDate(),
): "Overdue" | "Approaching" | "On Track" {
  if (complete) return "On Track";
  if (dueDate < today) return "Overdue";
  return dueDate <= offsetDate(7, new Date(`${today}T12:00:00`))
    ? "Approaching"
    : "On Track";
}
