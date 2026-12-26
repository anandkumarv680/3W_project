import express, { type Application } from "express";
import authRoutes from "./routes/auth.routes.js";

const app: Application = express(); // doubt

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// verify 
app.get("/verify", (req, res) => {
  res.status(200).json({
    message: "Backend is working",
  });
});


// Routes
app.use("/api/auth", authRoutes);

export default app;
