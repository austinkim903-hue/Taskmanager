import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/components/Dashboard";
import WeeklyTimetable from "@/components/WeeklyTimetable";
import ProjectBoard from "@/components/ProjectBoard";
import AcademicSection from "@/components/AcademicSection";
import GoalsTracker from "@/components/GoalsTracker";

type View = "dashboard" | "timetable" | "projects" | "academic" | "goals";

const Index = () => {
  const [view, setView] = useState<View>("dashboard");

  return (
    <AppLayout currentView={view} onViewChange={setView}>
      {view === "dashboard" && <Dashboard />}
      {view === "timetable" && <WeeklyTimetable />}
      {view === "projects" && <ProjectBoard />}
      {view === "academic" && <AcademicSection />}
      {view === "goals" && <GoalsTracker />}
    </AppLayout>
  );
};

export default Index;
