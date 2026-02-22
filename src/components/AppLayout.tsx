import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Calendar, Folder, GraduationCap, Target, Sun, Moon,
} from "lucide-react";

type View = "dashboard" | "timetable" | "projects" | "academic" | "goals";

interface AppLayoutProps {
  currentView: View;
  onViewChange: (view: View) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { view: View; icon: React.ElementType; label: string }[] = [
  { view: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { view: "timetable", icon: Calendar, label: "Timetable" },
  { view: "projects", icon: Folder, label: "Projects" },
  { view: "academic", icon: GraduationCap, label: "Academic" },
  { view: "goals", icon: Target, label: "Goals" },
];

export default function AppLayout({ currentView, onViewChange, children }: AppLayoutProps) {
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return true;
  });

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark(!dark);
  };

  // Set dark mode on first load
  useState(() => {
    document.documentElement.classList.add("dark");
  });

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="p-6">
          <h1 className="text-xl font-bold font-mono tracking-tight">
            <span className="text-primary">⚡</span> TaskFlow
          </h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono">student · dev · athlete</p>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(({ view, icon: Icon, label }) => (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                currentView === view
                  ? "bg-primary/10 text-primary glow-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={toggleDark}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full px-3 py-2"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
        <nav className="flex justify-around py-2">
          {NAV_ITEMS.map(({ view, icon: Icon }) => (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className={cn(
                "p-2.5 rounded-lg transition-colors",
                currentView === view ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
            </button>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
