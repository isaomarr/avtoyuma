import express from "express";
import { logger } from "./middleware/logger.js";
import { fakeUser } from "./middleware/fakeUser.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { washesRouter } from "./routes/washesRouter.js";
import { bookingsRouter } from "./routes/bookingsRouter.js";
import { meRouter } from "./routes/meRouter.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(logger);
app.use(express.json());
app.use(fakeUser);

app.get("/", (req, res) => {
  res.json({ name: "Avtoyuma API", version: "0.1.0" });
});

app.use("/washes", washesRouter);
app.use("/bookings", bookingsRouter);
app.use("/me", meRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Avtoyuma API: http://localhost:${PORT}`);
});
