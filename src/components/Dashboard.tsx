import { useState, useEffect } from "react";
import { Task, TaskStatus, EnergyLevel, ProjectName } from "@/lib/types";
import { getTasks, addTask, updateTask, deleteTask, getTaskStats } from "@/lib/store";
import { Plus, Flame, Zap, Brain, X, Check, MoreHorizontal, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newEnergy, setNewEnergy] = useState<EnergyLevel>("deep");

  useEffect(() => { setTasks(getTasks()); }, []);

  const stats = getTaskStats(tasks);
  const priorities = tasks.filter(t => t.priority && t.status !== "completed").slice(0, 3);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const task = addTask({ title: newTitle, status: "todo", energy: newEnergy, priority: true });
    setTasks([...tasks, task]);
    setNewTitle("");
    setShowAdd(false);
  };

  const handleStatusChange = (id: string, status: TaskStatus) => {
    const updated = updateTask(id, {
      status,
      ...(status === "completed" ? { completedAt: new Date().toISOString() } : {}),
    });
    setTasks(updated);
  };

  const handleDelete = (id: string) => {
    setTasks(deleteTask(id));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Good {getGreeting()} 👋</h1>
        <p className="text-muted-foreground mt-1 font-mono text-sm">{today}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Tasks" value={stats.total} icon={<Zap className="w-4 h-4" />} />
        <StatCard label="Completed" value={stats.completed} icon={<Check className="w-4 h-4" />} accent="success" />
        <StatCard label="In Progress" value={stats.inProgress} icon={<Flame className="w-4 h-4" />} accent="warning" />
        <StatCard label="Progress" value={`${stats.percentage}%`} icon={<Brain className="w-4 h-4" />} accent="info" />
      </div>

      {/* Progress bar */}
      <div className="glass-card p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Weekly Progress</span>
          <span className="text-sm font-mono text-primary">{stats.percentage}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary rounded-full transition-all duration-700 ease-out"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
      </div>

      {/* Daily Top 3 */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Flame className="w-5 h-5 text-primary" /> Daily Top 3
          </h2>
          <button
            onClick={() => setShowAdd(true)}
            className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        {showAdd && (
          <div className="flex gap-2 mb-4 animate-fade-in">
            <input
              autoFocus
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              placeholder="What's your priority?"
              className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={() => setNewEnergy(newEnergy === "deep" ? "light" : "deep")}
              className={cn(
                "px-3 py-2 rounded-lg text-xs font-medium",
                newEnergy === "deep" ? "energy-deep" : "energy-light"
              )}
            >
              {newEnergy === "deep" ? "🧠 Deep" : "💡 Light"}
            </button>
            <button onClick={handleAdd} className="gradient-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium">
              Add
            </button>
            <button onClick={() => setShowAdd(false)} className="text-muted-foreground p-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="space-y-2">
          {priorities.length === 0 && (
            <p className="text-muted-foreground text-sm text-center py-4">No priorities set yet. Add your top 3!</p>
          )}
          {priorities.map((task, i) => (
            <TaskRow key={task.id} task={task} index={i + 1} onStatusChange={handleStatusChange} onDelete={handleDelete} />
          ))}
        </div>
      </div>

      {/* Recent tasks */}
      <div className="glass-card p-5">
        <h2 className="text-lg font-semibold mb-4">All Tasks</h2>
        <div className="space-y-2">
          {tasks.length === 0 && (
            <p className="text-muted-foreground text-sm text-center py-4">No tasks yet. Start adding some!</p>
          )}
          {tasks.filter(t => !t.priority || t.status === "completed").slice(0, 10).map(task => (
            <TaskRow key={task.id} task={task} onStatusChange={handleStatusChange} onDelete={handleDelete} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, accent }: { label: string; value: string | number; icon: React.ReactNode; accent?: string }) {
  return (
    <div className="glass-card p-4">
      <div className={cn("flex items-center gap-2 text-muted-foreground mb-1", accent && `text-${accent}`)}>
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-2xl font-bold font-mono">{value}</p>
    </div>
  );
}

function TaskRow({ task, index, onStatusChange, onDelete }: {
  task: Task; index?: number;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}) {
  const nextStatus: Record<TaskStatus, TaskStatus> = {
    "todo": "in-progress",
    "in-progress": "completed",
    "completed": "todo",
  };

  return (
    <div className={cn(
      "flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group",
      task.status === "completed" && "opacity-60"
    )}>
      {index && <span className="text-primary font-mono font-bold text-sm w-5">{index}</span>}
      <button
        onClick={() => onStatusChange(task.id, nextStatus[task.status])}
        className={cn(
          "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors",
          task.status === "completed" ? "bg-success border-success" : "border-muted-foreground hover:border-primary"
        )}
      >
        {task.status === "completed" && <Check className="w-3 h-3 text-success-foreground" />}
      </button>
      <span className={cn("flex-1 text-sm", task.status === "completed" && "line-through")}>{task.title}</span>
      <span className={cn(
        "text-xs px-2 py-0.5 rounded-full font-medium",
        task.energy === "deep" ? "energy-deep" : "energy-light"
      )}>
        {task.energy === "deep" ? "🧠" : "💡"}
      </span>
      <span className={cn(
        "text-xs px-2 py-0.5 rounded font-mono",
        task.status === "todo" && "text-muted-foreground",
        task.status === "in-progress" && "text-warning",
        task.status === "completed" && "text-success"
      )}>
        {task.status}
      </span>
      <button onClick={() => onDelete(task.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
