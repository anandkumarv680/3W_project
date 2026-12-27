import cors from "cors";
import express, {
  type Application,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";

const app: Application = express(); // doubt

app.use(cors({
    origin: ["http://localhost:5173", (process.env.CLIENT_URL ?? "").replace(/\/$/, "")],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));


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
app.use("/api/posts", postRoutes);

// errors thrown by multer (wrong file type, file too large) and bad JSON
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(400).json({ success: false, message: error.message });
});

export default app;