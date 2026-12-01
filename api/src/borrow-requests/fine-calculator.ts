
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const overdueMilliseconds =
    returnDate.getTime() - dueDate.getTime();

  const overdueDays = Math.max(
    0,
    Math.ceil(overdueMilliseconds / millisecondsPerDay),
  );

  return Number((overdueDays * ratePerDay).toFixed(2));
}
