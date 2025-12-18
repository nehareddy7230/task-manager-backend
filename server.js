
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import taskRoutes from './routes/taskRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';

dotenv.config();
const app = express();

app.use('/score', scoreRoutes);
app.use(cors());
app.use(express.json());

// Serve static files from public
app.use(express.static(path.join(path.resolve(), 'public')));

// API routes
app.use('/tasks', taskRoutes);

// Fallback for root URL
app.get('/', (req, res) => {
  res.sendFile(path.join(path.resolve(), 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
