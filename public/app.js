const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const scoreBox = document.getElementById('score'); // add this in HTML

const API_URL = 'http://localhost:5000/tasks';
const SCORE_URL = 'http://localhost:5000/score';

// ---------------- Fetch tasks ----------------
const fetchTasks = async () => {
  const res = await fetch(API_URL);
  const tasks = await res.json();
  renderTasks(tasks);
};

// ---------------- Fetch score ----------------
const fetchScore = async () => {
  const res = await fetch(SCORE_URL);
  const data = await res.json();
  scoreBox.innerText = `🔥 Productivity Score: ${data.score}`;
};

// ---------------- Render tasks ----------------
const renderTasks = (tasks) => {
  taskList.innerHTML = '';

  tasks.forEach(task => {
    const li = document.createElement('li');

    li.innerHTML = `
      <div class="task-info">
        <strong>${task.title}</strong>
        <span>${task.description || 'No description'}</span>
        <small>Duration: ${task.duration} min</small>
        <small>Status: ${task.status}</small>
      </div>
      <div class="task-actions">
        ${task.status === 'pending'
          ? `<button class="start">Start</button>`
          : ''
        }
        <button class="complete">Done</button>
        <button class="delete">Delete</button>
      </div>
    `;

    // START
    const startBtn = li.querySelector('.start');
    if (startBtn) {
      startBtn.onclick = async () => {
        await fetch(`${API_URL}/${task.id}/start`, { method: 'PATCH' });
        fetchTasks();
      };
    }

    // COMPLETE (score++)
    li.querySelector('.complete').onclick = async () => {
      await fetch(`${API_URL}/${task.id}/complete`, { method: 'DELETE' });
      fetchTasks();
      fetchScore();
    };

    // MANUAL DELETE
    li.querySelector('.delete').onclick = async () => {
      await fetch(`${API_URL}/${task.id}`, { method: 'DELETE' });
      fetchTasks();
    };

    taskList.appendChild(li);
  });
};

// ---------------- Add task ----------------
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const duration = document.getElementById('duration').value;

  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, duration })
  });

  taskForm.reset();
  fetchTasks();
});

// initial load
fetchTasks();
fetchScore();
