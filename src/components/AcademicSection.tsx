import { useState, useEffect } from "react";
import { Task, TaskStatus, EnergyLevel, UNITS } from "@/lib/types";
import { getTasks, addTask, updateTask, deleteTask, getTaskStats } from "@/lib/store";
import { Plus, Check, Trash2, X, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AcademicSection() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeUnit, setActiveUnit] = useState(UNITS[0]);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => { setTasks(getTasks()); }, []);

  const unitTasks = tasks.filter(t => t.unit === activeUnit);
  const stats = getTaskStats(unitTasks);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const task = addTask({ title: newTitle, status: "todo", energy: "deep", unit: activeUnit, priority: false });
    setTasks([...tasks, task]);
    setNewTitle("");
    setShowAdd(false);
  };

  const handleStatusChange = (id: string, status: TaskStatus) => {
    const updated = updateTask(id, { status, ...(status === "completed" ? { completedAt: new Date().toISOString() } : {}) });
    setTasks(updated);
  };

  const handleDelete = (id: string) => {
    setTasks(deleteTask(id));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">📚 Academic Tracker</h1>
        <p className="text-muted-foreground text-sm mt-1">Track assignments and study tasks per unit</p>
      </div>

      {/* Unit tabs */}
      <div className="flex flex-wrap gap-2">
        {UNITS.map(unit => {
          const uTasks = tasks.filter(t => t.unit === unit);
          const uStats = getTaskStats(uTasks);
          return (
            <button
              key={unit}
              onClick={() => setActiveUnit(unit)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all relative",
                activeUnit === unit
                  ? "gradient-primary text-primary-foreground glow-primary"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {unit}
              {uTasks.length > 0 && (
                <span className="ml-2 text-xs opacity-75">{uStats.percentage}%</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Unit progress */}
      <div className="glass-card p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> {activeUnit}
          </span>
          <span className="font-mono text-primary">{stats.percentage}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full gradient-primary rounded-full transition-all duration-700" style={{ width: `${stats.percentage}%` }} />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>{stats.completed}/{stats.total} completed</span>
          <span>{stats.inProgress} in progress</span>
        </div>
      </div>

      {/* Add task */}
      {showAdd ? (
        <div className="glass-card p-4 flex gap-2 animate-fade-in">
          <input
            autoFocus
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder={`Add task for ${activeUnit}...`}
            className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <button onClick={handleAdd} className="gradient-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium">Add</button>
          <button onClick={() => setShowAdd(false)} className="text-muted-foreground p-2"><X className="w-4 h-4" /></button>
        </div>
      ) : (
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Plus className="w-4 h-4" /> Add Task
        </button>
      )}

      {/* Tasks list */}
      <div className="glass-card p-4 space-y-2">
        {unitTasks.length === 0 && (
          <p className="text-muted-foreground text-sm text-center py-6">No tasks for {activeUnit} yet</p>
        )}
        {unitTasks.map(task => (
          <div key={task.id} className={cn("flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group", task.status === "completed" && "opacity-60")}>
            <button
              onClick={() => handleStatusChange(task.id, task.status === "completed" ? "todo" : task.status === "todo" ? "in-progress" : "completed")}
              className={cn(
                "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                task.status === "completed" ? "bg-success border-success" : "border-muted-foreground hover:border-primary"
              )}
            >
              {task.status === "completed" && <Check className="w-3 h-3 text-success-foreground" />}
            </button>
            <span className={cn("flex-1 text-sm", task.status === "completed" && "line-through")}>{task.title}</span>
            <span className={cn("text-xs font-mono", task.status === "in-progress" && "text-warning", task.status === "completed" && "text-success")}>
              {task.status}
            </span>
            <button onClick={() => handleDelete(task.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
