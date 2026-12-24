
import { Router } from "express";
import { getInstruments } from "../controllers/instrumentController.js";

const router = Router();

router.get("/", getInstruments);

export default router;
