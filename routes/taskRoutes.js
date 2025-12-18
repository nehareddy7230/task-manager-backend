import express from "express";
import {
  getTasks,
  createTask,
  startTask,
  completeTask,
  updateTask,
  deleteTask
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/", getTasks);
router.post("/", createTask);

router.patch("/:id/start", startTask);
router.delete("/:id/complete", completeTask);

router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
