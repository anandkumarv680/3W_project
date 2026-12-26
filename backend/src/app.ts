import express, { Application, Request, Response } from "express";

const app: Application = express(); // doubt

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    message: "Backend is working",
  });
});

export default app;
