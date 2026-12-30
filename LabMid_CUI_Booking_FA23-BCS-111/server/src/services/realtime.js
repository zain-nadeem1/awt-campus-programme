let io;
export function setIO(serverIO) { io = serverIO; }
export function emitSeatsChanged(event) {
  if (!io) return;
  io.emit("seats:changed", {
    eventId: String(event._id),
    totalSeats: event.totalSeats,
    reservedSeats: event.reservedSeats,
    availableSeats: event.totalSeats - event.reservedSeats
  });
}
export function emitReservationUpdated(reservation) {
  if (!io) return;
  const payload = {
    reservationId: String(reservation._id),
    eventId: String(reservation.event),
    studentId: String(reservation.student),
    quantity: reservation.quantity,
    status: reservation.status,
    updatedAt: reservation.updatedAt
  };
  io.to(`user:${reservation.student}`).emit("reservation:updated", payload);
  io.to("role:staff").emit("reservation:updated", payload);
  io.to("role:admin").emit("reservation:updated", payload);
}
