// selectedDate is YYYY-MM-DD or "all". Live occupancy never follows a future date filter.
export function buildTablePlan(tables, bookings, selectedDate) {
  const reservations = bookings
    .filter((r) => selectedDate === "all" || r.bookingDate === selectedDate)
    .sort((a, b) =>
      `${a.bookingDate}T${a.bookingTime}`.localeCompare(
        `${b.bookingDate}T${b.bookingTime}`,
      ),
    );
  return {
    reservations,
    tables: tables.map((table) => {
      const dayBookings = reservations.filter(
        (r) => String(r.tableId) === String(table.id),
      );
      return {
        ...table,
        dayBookings,
        status: table.currentSession
          ? "occupied"
          : dayBookings.length
            ? "reserved"
            : "available",
      };
    }),
  };
}
export function canCheckIn(reservation, now = new Date()) {
  if (!reservation?.bookingDate || !reservation?.bookingTime) return false;
  const minutes =
    (new Date(`${reservation.bookingDate}T${reservation.bookingTime}:00`) -
      now) /
    60000;
  return minutes >= -30 && minutes <= 180;
}
