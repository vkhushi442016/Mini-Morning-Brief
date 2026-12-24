
import { Router } from "express";
import { getBrief } from "../controllers/briefController.js";

const router = Router();

router.get("/", getBrief);

export default router;
