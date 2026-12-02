import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Invalid email"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["attendee", "organizer"]).optional(),
});

export const loginSchema = z.object({
  email: z.email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "Must be a positive integer"),
});

export const eventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.coerce.date(),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.coerce.number().int().positive("Must be greater than 0"),
  price: z.coerce.number().min(0, "Must be 0 or greater"),
});

export const updateEventSchema = eventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Invalid email"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["attendee", "organizer"]).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").optional(),
  email: z.email("Invalid email").optional(),
  password: z.string().optional(),
  role: z.enum(["attendee", "organizer"]).optional(),
});

export const bookingSchema = z.object({
  event_id: z.coerce.number().int().positive("Must be a positive integer"),
  tickets_booked: z.coerce.number().int().positive("Must be at least 1"),
});
