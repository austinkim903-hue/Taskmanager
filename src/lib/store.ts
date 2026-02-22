import { Task, WeeklyGoal, TimeBlock, Project, DEFAULT_TIME_BLOCKS } from "./types";

const KEYS = {
  tasks: "taskmanager_tasks",
  goals: "taskmanager_goals",
  timeBlocks: "taskmanager_timeblocks",
  projects: "taskmanager_projects",
  timetableProgress: "taskmanager_timetable_progress",
} as const;

const DEFAULT_PROJECTS: Project[] = [
  { key: "rentease", label: "RentEase", emoji: "🏠" },
  { key: "grocery", label: "Grocery App", emoji: "🛒" },
];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Tasks
export function getTasks(): Task[] {
  return load<Task[]>(KEYS.tasks, []);
}
export function saveTasks(tasks: Task[]) {
  save(KEYS.tasks, tasks);
}
export function addTask(task: Omit<Task, "id" | "createdAt">): Task {
  const tasks = getTasks();
  const newTask: Task = { ...task, id: generateId(), createdAt: new Date().toISOString() };
  tasks.push(newTask);
  saveTasks(tasks);
  return newTask;
}
export function updateTask(id: string, updates: Partial<Task>) {
  const tasks = getTasks().map(t => t.id === id ? { ...t, ...updates } : t);
  saveTasks(tasks);
  return tasks;
}
export function deleteTask(id: string) {
  const tasks = getTasks().filter(t => t.id !== id);
  saveTasks(tasks);
  return tasks;
}

// Goals
export function getGoals(): WeeklyGoal[] {
  return load<WeeklyGoal[]>(KEYS.goals, []);
}
export function saveGoals(goals: WeeklyGoal[]) {
  save(KEYS.goals, goals);
}
export function addGoal(text: string): WeeklyGoal {
  const goals = getGoals();
  const goal: WeeklyGoal = { id: generateId(), text, completed: false, weekStart: getWeekStart() };
  goals.push(goal);
  saveGoals(goals);
  return goal;
}
export function toggleGoal(id: string) {
  const goals = getGoals().map(g => g.id === id ? { ...g, completed: !g.completed } : g);
  saveGoals(goals);
  return goals;
}
export function deleteGoal(id: string) {
  const goals = getGoals().filter(g => g.id !== id);
  saveGoals(goals);
  return goals;
}

// Projects
export function getProjects(): Project[] {
  return load<Project[]>(KEYS.projects, DEFAULT_PROJECTS);
}
export function saveProjects(projects: Project[]) {
  save(KEYS.projects, projects);
}
export function addProject(project: Project): Project[] {
  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);
  return projects;
}
export function deleteProject(key: string): Project[] {
  const projects = getProjects().filter(p => p.key !== key);
  saveProjects(projects);
  return projects;
}

// Time blocks
export function getTimeBlocks(): TimeBlock[] {
  return load<TimeBlock[]>(KEYS.timeBlocks, DEFAULT_TIME_BLOCKS);
}
export function saveTimeBlocks(blocks: TimeBlock[]) {
  save(KEYS.timeBlocks, blocks);
}

interface TimetableProgress {
  weekStart: string;
  completedBlockIds: string[];
}

function buildEmptyTimetableProgress(weekStart: string): TimetableProgress {
  return { weekStart, completedBlockIds: [] };
}

export function getCurrentWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(now.setDate(diff)).toISOString().split("T")[0];
}

export function getTimetableProgress(): TimetableProgress {
  const currentWeekStart = getCurrentWeekStart();
  const progress = load<TimetableProgress>(KEYS.timetableProgress, buildEmptyTimetableProgress(currentWeekStart));

  if (progress.weekStart !== currentWeekStart) {
    const resetProgress = buildEmptyTimetableProgress(currentWeekStart);
    save(KEYS.timetableProgress, resetProgress);
    return resetProgress;
  }

  return progress;
}

export function toggleTimetableBlockCompletion(blockId: string): TimetableProgress {
  const progress = getTimetableProgress();
  const isCompleted = progress.completedBlockIds.includes(blockId);

  const next: TimetableProgress = {
    ...progress,
    completedBlockIds: isCompleted
      ? progress.completedBlockIds.filter(id => id !== blockId)
      : [...progress.completedBlockIds, blockId],
  };

  save(KEYS.timetableProgress, next);
  return next;
}

export function resetTimetableProgress(): TimetableProgress {
  const next = buildEmptyTimetableProgress(getCurrentWeekStart());
  save(KEYS.timetableProgress, next);
  return next;
}

// Helpers
function getWeekStart(): string {
  return getCurrentWeekStart();
}

export function getTaskStats(tasks: Task[]) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === "completed").length;
  const inProgress = tasks.filter(t => t.status === "in-progress").length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, inProgress, percentage };
}
