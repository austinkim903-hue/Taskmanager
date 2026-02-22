import { useState, useEffect } from "react";
import { WeeklyGoal } from "@/lib/types";
import { getGoals, addGoal, toggleGoal, deleteGoal } from "@/lib/store";
import { Plus, Check, Trash2, X, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GoalsTracker() {
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newText, setNewText] = useState("");

  useEffect(() => { setGoals(getGoals()); }, []);

  const completed = goals.filter(g => g.completed).length;
  const total = goals.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleAdd = () => {
    if (!newText.trim()) return;
    addGoal(newText);
    setGoals(getGoals());
    setNewText("");
    setShowAdd(false);
  };

  const handleToggle = (id: string) => {
    setGoals(toggleGoal(id));
  };

  const handleDelete = (id: string) => {
    setGoals(deleteGoal(id));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">🎯 Weekly Goals</h1>
        <p className="text-muted-foreground text-sm mt-1">Set and track your weekly objectives</p>
      </div>

      {/* Progress ring */}
      <div className="glass-card p-6 flex items-center gap-6">
        <div className="relative w-24 h-24">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" strokeWidth="8" className="stroke-muted" />
            <circle
              cx="50" cy="50" r="42" fill="none" strokeWidth="8"
              className="stroke-primary transition-all duration-700"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 2.64} ${264 - percentage * 2.64}`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold font-mono">{percentage}%</span>
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold">{completed}/{total}</p>
          <p className="text-muted-foreground text-sm">goals completed</p>
          <div className="flex items-center gap-1 mt-2 text-primary text-sm">
            <Target className="w-4 h-4" />
            <span className="font-medium">Keep pushing!</span>
          </div>
        </div>
      </div>

      {/* Add goal */}
      {showAdd ? (
        <div className="glass-card p-4 flex gap-2 animate-fade-in">
          <input
            autoFocus
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder="What do you want to achieve this week?"
            className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
          />
          <button onClick={handleAdd} className="gradient-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium">Add</button>
          <button onClick={() => setShowAdd(false)} className="text-muted-foreground p-2"><X className="w-4 h-4" /></button>
        </div>
      ) : (
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors">
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      )}

      {/* Goals list */}
      <div className="space-y-2">
        {goals.length === 0 && (
          <div className="glass-card p-8 text-center">
            <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No goals set yet. What will you conquer this week?</p>
          </div>
        )}
        {goals.map(goal => (
          <div key={goal.id} className={cn("glass-card p-4 flex items-center gap-3 group", goal.completed && "opacity-60")}>
            <button
              onClick={() => handleToggle(goal.id)}
              className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                goal.completed ? "bg-success border-success" : "border-muted-foreground hover:border-primary"
              )}
            >
              {goal.completed && <Check className="w-3.5 h-3.5 text-success-foreground" />}
            </button>
            <span className={cn("flex-1 text-sm font-medium", goal.completed && "line-through")}>{goal.text}</span>
            <button onClick={() => handleDelete(goal.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
