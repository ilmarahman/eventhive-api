import { pool } from "../../db";
import type { IEvent } from "./events.interface";
import { AppError } from "../../middleware/AppError";

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result;
};

const getAllEventsFromDB = async () => {
  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC",
  );
  return result;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      u.id AS user_id,
      u.name AS organizer_name,
      u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id=$1
    `,
    [id],
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = result.rows[0];

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    organizer: {
      id: event.user_id,
      name: event.organizer_name,
      email: event.organizer_email,
    },
    created_at: event.created_at,
    updated_at: event.updated_at,
  };
};

const updateEventIntoDB = async (payload: Partial<IEvent>, id: string) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id=$1", [
    id,
  ]);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];
  const totalSeats = payload.total_seats ?? event.total_seats;
  let availableSeats = event.available_seats;

  if (payload.total_seats !== undefined) {
    const bookedResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS tickets_sold
       FROM bookings
       WHERE event_id=$1 AND status='confirmed'`,
      [id],
    );
    const ticketsSold = Number(bookedResult.rows[0].tickets_sold);

    if (totalSeats < ticketsSold) {
      throw new AppError(400, "Total seats cannot be lower than tickets sold");
    }

    availableSeats = totalSeats - ticketsSold;
  }

  const result = await pool.query(
    `
    UPDATE events SET
      title = COALESCE($1,title),
      description = COALESCE($2,description),
      category = COALESCE($3,category),
      date = COALESCE($4,date),
      location = COALESCE($5,location),
      total_seats = $6,
      available_seats = $7,
      price = COALESCE($8,price),
      updated_at = NOW()
     WHERE id=$9
     RETURNING *
    `,
    [
      payload.title ?? null,
      payload.description ?? null,
      payload.category ?? null,
      payload.date ?? null,
      payload.location ?? null,
      totalSeats,
      availableSeats,
      payload.price ?? null,
      id,
    ],
  );

  return result;
};

const deleteSingleEventFromDB = async (id: string) => {
  const eventResult = await pool.query("SELECT id FROM events WHERE id=$1", [
    id,
  ]);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const bookingResult = await pool.query(
    "SELECT id FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1",
    [id],
  );
  if (bookingResult.rowCount !== 0) {
    throw new AppError(
      400,
      "Event cannot be deleted while it has active bookings",
    );
  }

  const result = await pool.query(
    "DELETE FROM events WHERE id=$1 RETURNING *",
    [id],
  );
  return result;
};

export const eventsService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteSingleEventFromDB,
};
