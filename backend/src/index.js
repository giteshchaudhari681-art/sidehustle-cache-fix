const express = require('express');
const cors = require('cors');
const CacheService = require('./services/cacheService');
const TaskService = require('./services/taskService');

const app = express();
const cache = new CacheService();
const taskService = new TaskService(cache);

app.use(cors());
app.use(express.json());

function parseTaskId(value) {
  const id = Number.parseInt(value, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function buildTaskPayload(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const price = Number.parseFloat(body.price);

  if (!title || !description || !Number.isFinite(price) || price < 0) {
    return null;
  }

  return { title, description, price };
}

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await taskService.getAllTasks();
    res.status(200).json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.get('/tasks/:id', async (req, res) => {
  const id = parseTaskId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  try {
    const task = await taskService.getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    return res.status(500).json({ error: 'Failed to fetch task' });
  }
});

app.post('/tasks', async (req, res) => {
  const payload = buildTaskPayload(req.body);

  if (!payload) {
    return res.status(400).json({ error: 'Invalid task payload' });
  }

  try {
    const newTask = await taskService.createTask(payload);
    return res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({ error: 'Failed to create task' });
  }
});

app.put('/tasks/:id', async (req, res) => {
  const id = parseTaskId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  const payload = buildTaskPayload(req.body);

  if (!payload) {
    return res.status(400).json({ error: 'Invalid task payload' });
  }

  try {
    const updatedTask = await taskService.updateTask(id, payload);

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  const id = parseTaskId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  try {
    const deletedTask = await taskService.deleteTask(id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(204).send();
  } catch (error) {
    console.error('Error deleting task:', error);
    return res.status(500).json({ error: 'Failed to delete task' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
