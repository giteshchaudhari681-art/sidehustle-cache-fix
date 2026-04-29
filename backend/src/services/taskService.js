const prisma = require('../lib/prisma');

const TASKS_LIST_KEY = 'tasks:list';
const TASK_KEY_PREFIX = 'task:';

class TaskService {
  constructor(cache) {
    this.cache = cache;
  }

  getTaskCacheKey(id) {
    return `${TASK_KEY_PREFIX}${id}`;
  }

  async getAllTasks() {
    const cachedTasks = this.cache.get(TASKS_LIST_KEY);

    if (cachedTasks) {
      return cachedTasks;
    }

    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
    });

    this.cache.set(TASKS_LIST_KEY, tasks);
    return tasks;
  }

  async getTaskById(id) {
    const taskCacheKey = this.getTaskCacheKey(id);
    const cachedTask = this.cache.get(taskCacheKey);

    if (cachedTask) {
      return cachedTask;
    }

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return null;
    }

    this.cache.set(taskCacheKey, task);
    return task;
  }

  async createTask(data) {
    const newTask = await prisma.task.create({ data });

    this.cache.delete(TASKS_LIST_KEY);
    this.cache.set(this.getTaskCacheKey(newTask.id), newTask);

    return newTask;
  }

  async updateTask(id, data) {
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return null;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data,
    });

    this.cache.delete(TASKS_LIST_KEY);
    this.cache.set(this.getTaskCacheKey(id), updatedTask);

    return updatedTask;
  }

  async deleteTask(id) {
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return null;
    }

    await prisma.task.delete({
      where: { id },
    });

    this.cache.delete(TASKS_LIST_KEY);
    this.cache.delete(this.getTaskCacheKey(id));

    return existingTask;
  }
}

module.exports = TaskService;
