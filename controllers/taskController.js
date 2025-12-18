// backend/controllers/taskController.js
import db from '../firebase/firebase.js';

// utility
const todayDate = () => new Date().toISOString().split('T')[0];

// ---------------- Get all tasks (DAILY RESET) ----------------
export const getTasks = async (req, res) => {
  try {
    const snapshot = await db.collection('tasks').get();
    const tasks = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(task => task.createdDate === todayDate());

    res.status(200).json(tasks);
  } catch (err) {
    console.error('Error fetching tasks:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

// ---------------- Create a new task ----------------
export const createTask = async (req, res) => {
  try {
    const { title, description, duration } = req.body;

    if (!title || !duration) {
      return res.status(400).json({ error: 'Title and duration are required' });
    }

    const taskData = {
      title,
      description: description || '',
      duration: Number(duration), // minutes
      status: 'pending',
      startedAt: null,
      completed: false,
      createdAt: new Date().toISOString(),
      createdDate: todayDate()
    };

    const docRef = await db.collection('tasks').add(taskData);
    res.status(201).json({ id: docRef.id, ...taskData });
  } catch (err) {
    console.error('Error creating task:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

// ---------------- Start a task ----------------
export const startTask = async (req, res) => {
  try {
    const { id } = req.params;

    await db.collection('tasks').doc(id).update({
      status: 'running',
      startedAt: new Date().toISOString()
    });

    res.status(200).json({ message: 'Task started' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to start task' });
  }
};

// ---------------- Complete Task (Done = score++) ----------------
export const completeTask = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Delete task
    await db.collection('tasks').doc(id).delete();

    // 2. Increment productivity score
    const scoreRef = db.collection('meta').doc('score');

    await db.runTransaction(async (transaction) => {
      const scoreDoc = await transaction.get(scoreRef);
      const currentScore = scoreDoc.exists ? scoreDoc.data().value : 0;

      transaction.set(scoreRef, { value: currentScore + 1 });
    });

    res.status(200).json({ message: 'Task completed, score updated' });
  } catch (err) {
    console.error('Error completing task:', err);
    res.status(500).json({ error: 'Failed to complete task' });
  }
};

// ---------------- Auto Cleanup (EXPIRED TASKS) ----------------
export const cleanupTasks = async () => {
  const snapshot = await db.collection('tasks')
    .where('status', '==', 'running')
    .get();

  const now = Date.now();

  snapshot.docs.forEach(async doc => {
    const task = doc.data();
    const start = new Date(task.startedAt).getTime();
    const durationMs = task.duration * 60 * 1000;

    if (now - start >= durationMs) {
      await db.collection('tasks').doc(doc.id).delete();
    }
  });
};
// ---------------- Manual Delete (NO SCORE) ----------------
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('tasks').doc(id).delete();
    res.status(200).json({ message: 'Task deleted manually' });
  } catch (err) {
    console.error('Error deleting task:', err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};
// ---------------- Update task (title / description / duration) ----------------
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, duration } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (duration !== undefined) updateData.duration = Number(duration);

    await db.collection('tasks').doc(id).update(updateData);

    const updatedDoc = await db.collection('tasks').doc(id).get();
    res.status(200).json({ id: updatedDoc.id, ...updatedDoc.data() });
  } catch (err) {
    console.error('Error updating task:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
};
