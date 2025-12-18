import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  duration: Number,
  completed: Boolean,
  userId: String   // ← ADD THIS LINE
});

export default mongoose.model("Task", taskSchema);
