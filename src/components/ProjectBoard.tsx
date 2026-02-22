import { useState, useEffect } from "react";
import { Task, TaskStatus, EnergyLevel, ProjectName, Project } from "@/lib/types";
import { getTasks, addTask, updateTask, deleteTask, getTaskStats, getProjects, addProject as storeAddProject } from "@/lib/store";
import { Plus, Check, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_COLS: { status: TaskStatus; label: string; color: string }[] = [
  { status: "todo", label: "To Do", color: "text-muted-foreground" },
  { status: "in-progress", label: "In Progress", color: "text-warning" },
  { status: "completed", label: "Completed", color: "text-success" },
];

const EMOJI_OPTIONS = ["🏠", "🛒", "📱", "🎮", "💼", "🚀", "📦", "🔧", "🎨", "📊"];

export default function ProjectBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectName>("");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newEnergy, setNewEnergy] = useState<EnergyLevel>("deep");
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectEmoji, setNewProjectEmoji] = useState("🚀");

  useEffect(() => {
    setTasks(getTasks());
    const p = getProjects();
    setProjects(p);
    if (p.length > 0) setActiveProject(p[0].key);
  }, []);

  const projectTasks = tasks.filter(t => t.project === activeProject);
  const stats = getTaskStats(projectTasks);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const task = addTask({ title: newTitle, status: "todo", energy: newEnergy, project: activeProject, priority: false });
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

  const handleAddProject = () => {
    if (!newProjectName.trim()) return;
    const key = newProjectName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const updated = storeAddProject({ key, label: newProjectName, emoji: newProjectEmoji });
    setProjects(updated);
    setActiveProject(key);
    setNewProjectName("");
    setShowAddProject(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">🧩 Project Boards</h1>
        <p className="text-muted-foreground text-sm mt-1">Track features for each project</p>
      </div>

      {/* Project tabs */}
      <div className="flex gap-2 flex-wrap">
        {projects.map(p => (
          <button
            key={p.key}
            onClick={() => setActiveProject(p.key)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeProject === p.key
                ? "gradient-primary text-primary-foreground glow-primary"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {p.emoji} {p.label}
          </button>
        ))}
        <button
          onClick={() => setShowAddProject(true)}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-dashed border-muted-foreground/40 text-muted-foreground hover:text-foreground hover:border-primary transition-all flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Project
        </button>
      </div>

      {/* Add project form */}
      {showAddProject && (
        <div className="glass-card p-4 flex flex-col gap-3 animate-fade-in">
          <div className="flex gap-2">
            <input
              autoFocus
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAddProject()}
              placeholder="Project name..."
              className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button onClick={handleAddProject} className="gradient-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium">Add</button>
            <button onClick={() => setShowAddProject(false)} className="text-muted-foreground p-2"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {EMOJI_OPTIONS.map(e => (
              <button
                key={e}
                onClick={() => setNewProjectEmoji(e)}
                className={cn("w-8 h-8 rounded-md text-base flex items-center justify-center transition-all", newProjectEmoji === e ? "bg-primary/20 ring-1 ring-primary" : "bg-muted hover:bg-muted/80")}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeProject && (
        <>
          {/* Progress */}
          <div className="glass-card p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">{projects.find(p => p.key === activeProject)?.label} Progress</span>
              <span className="font-mono text-primary">{stats.percentage}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full gradient-primary rounded-full transition-all duration-700" style={{ width: `${stats.percentage}%` }} />
            </div>
          </div>

          {/* Add task */}
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors">
            <Plus className="w-4 h-4" /> Add Feature
          </button>

          {showAdd && (
            <div className="glass-card p-4 flex gap-2 animate-fade-in">
              <input
                autoFocus
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAdd()}
                placeholder="Feature name..."
                className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
              />
              <button onClick={() => setNewEnergy(newEnergy === "deep" ? "light" : "deep")} className={cn("px-3 py-2 rounded-lg text-xs font-medium", newEnergy === "deep" ? "energy-deep" : "energy-light")}>
                {newEnergy === "deep" ? "🧠 Deep" : "💡 Light"}
              </button>
              <button onClick={handleAdd} className="gradient-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium">Add</button>
              <button onClick={() => setShowAdd(false)} className="text-muted-foreground p-2"><X className="w-4 h-4" /></button>
            </div>
          )}

          {/* Kanban columns */}
          <div className="grid md:grid-cols-3 gap-4">
            {STATUS_COLS.map(col => (
              <div key={col.status} className="glass-card p-4">
                <h3 className={cn("text-sm font-semibold mb-3 flex items-center gap-2", col.color)}>
                  <span className={cn("w-2 h-2 rounded-full", col.status === "todo" && "bg-muted-foreground", col.status === "in-progress" && "bg-warning", col.status === "completed" && "bg-success")} />
                  {col.label}
                  <span className="text-xs bg-muted rounded-full px-2 py-0.5 ml-auto font-mono">
                    {projectTasks.filter(t => t.status === col.status).length}
                  </span>
                </h3>
                <div className="space-y-2">
                  {projectTasks.filter(t => t.status === col.status).map(task => (
                    <div key={task.id} className="bg-muted/50 rounded-lg p-3 group hover:bg-muted transition-colors">
                      <div className="flex items-start justify-between">
                        <span className="text-sm">{task.title}</span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {task.status !== "completed" && (
                            <button
                              onClick={() => handleStatusChange(task.id, task.status === "todo" ? "in-progress" : "completed")}
                              className="text-muted-foreground hover:text-success p-1"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                          <button onClick={() => handleDelete(task.id)} className="text-muted-foreground hover:text-destructive p-1">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full mt-2 inline-block", task.energy === "deep" ? "energy-deep" : "energy-light")}>
                        {task.energy === "deep" ? "🧠 Deep Work" : "💡 Light Work"}
                      </span>
                    </div>
                  ))}
                  {projectTasks.filter(t => t.status === col.status).length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No tasks</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}