import { pool } from "../../db";
import { AppError } from "../../middleware/AppError";

const bookEventIntoDB = async (
  eventId: number,
  ticketsBooked: number,
  attendeeId: number,
) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id=$1", [
    eventId,
  ]);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (Number(event.organizer_id) === Number(attendeeId)) {
    throw new AppError(403, "Organizers cannot book their own events");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Event has already passed");
  }

  if (Number(event.available_seats) < ticketsBooked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);

  await pool.query(
    `UPDATE events
     SET available_seats=available_seats-$1, updated_at=NOW()
     WHERE id=$2`,
    [ticketsBooked, eventId],
  );

  const result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [eventId, attendeeId, ticketsBooked, totalPrice, "confirmed"],
  );

  return result;
};

const getUserBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );

  const bookings = result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));

  return bookings;
};

const cancelBookingIntoDB = async (bookingId: string) => {
  const id = Number(bookingId);

  const bookingResult = await pool.query(
    `
    SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id=b.event_id
     WHERE b.id=$1
    `,
    [id],
  );

  if (bookingResult.rowCount === 0) {
    throw new AppError(404, "Booking not found");
  }

  const booking = bookingResult.rows[0];

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError(
      400,
      "Booking cannot be cancelled after the event has started",
    );
  }

  await pool.query(
    `UPDATE events
     SET available_seats=available_seats+$1, updated_at=NOW()
     WHERE id=$2`,
    [booking.tickets_booked, booking.event_id],
  );

  const result = await pool.query(
    `UPDATE bookings
     SET status='cancelled', updated_at=NOW()
     WHERE id=$1
     RETURNING *`,
    [id],
  );

  return result;
};

export const bookingsService = {
  bookEventIntoDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB,
};
