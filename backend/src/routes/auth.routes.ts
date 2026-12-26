import { signup, login } from "../controllers/auth.controller.js";
import { Router } from "express";

const router = Router(); // doubt 

router.post("/signup", signup);
router.post("/login", login);

export default router;