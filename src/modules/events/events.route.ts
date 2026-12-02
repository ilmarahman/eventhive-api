import { Router } from "express";
import { eventsController } from "./events.controller";
import auth from "../../middleware/auth";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { verifyEventOwner } from "../../middleware/verifyEventOwner";
import { validateBody, validateParams } from "../../middleware/validate";
import {
  eventSchema,
  idParamSchema,
  updateEventSchema,
} from "../../validation/schemas";

const router = Router();

router.post(
  "/",
  auth,
  authorizeRoles("organizer"),
  validateBody(eventSchema),
  eventsController.createEvent,
);

router.get("/", eventsController.getAllEvents);

router.get(
  "/:id",
  validateParams(idParamSchema),
  eventsController.getSingleEvent,
);

router.patch(
  "/:id",
  auth,
  authorizeRoles("organizer"),
  validateParams(idParamSchema),
  verifyEventOwner,
  validateBody(updateEventSchema),
  eventsController.updateEvent,
);

router.delete(
  "/:id",
  auth,
  authorizeRoles("organizer"),
  validateParams(idParamSchema),
  verifyEventOwner,
  eventsController.deleteEvent,
);

export const eventsRoute = router;
