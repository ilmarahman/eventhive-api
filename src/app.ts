import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { errorHandler } from "./middleware/errorHandler";
import { authRoute } from "./modules/auth/auth.route";
import { bookingsRoute } from "./modules/bookings/bookings.route";
import { eventsRoute } from "./modules/events/events.route";

const app: Application = express();

app.use(express.json());

app.use("/api/v1/events", eventsRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/bookings", bookingsRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Ilma Rahman",
  });
});

app.use(errorHandler);

export default app;
