export type EnergyLevel = "deep" | "light";
export type TaskStatus = "todo" | "in-progress" | "completed";
export type ProjectName = string;

export interface Project {
  key: string;
  label: string;
  emoji: string;
}
export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  energy: EnergyLevel;
  project?: ProjectName;
  unit?: string;
  priority: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface TimeBlock {
  id: string;
  day: DayOfWeek;
  startHour: number;
  endHour: number;
  label: string;
  type: "class" | "basketball" | "deep-work" | "review" | "break" | "project";
  color?: string;
}

export interface WeeklyGoal {
  id: string;
  text: string;
  completed: boolean;
  weekStart: string;
}

export const DAYS: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu",
  friday: "Fri", saturday: "Sat", sunday: "Sun",
};

export const UNITS = ["AI", "Simulation", "HCI", "Networking", "Database Systems"];

export const DEFAULT_TIME_BLOCKS: TimeBlock[] = [
  { id: "1", day: "monday", startHour: 6, endHour: 8, label: "Deep Work", type: "deep-work" },
  { id: "2", day: "monday", startHour: 8, endHour: 12, label: "Classes", type: "class" },
  { id: "3", day: "monday", startHour: 12, endHour: 13, label: "Lunch Break", type: "break" },
  { id: "4", day: "monday", startHour: 13, endHour: 16, label: "Project Work", type: "project" },
  { id: "5", day: "monday", startHour: 16, endHour: 20, label: "Basketball", type: "basketball" },
  { id: "6", day: "monday", startHour: 20, endHour: 22, label: "Night Review", type: "review" },
  { id: "7", day: "tuesday", startHour: 6, endHour: 8, label: "Deep Work", type: "deep-work" },
  { id: "8", day: "tuesday", startHour: 8, endHour: 12, label: "Classes", type: "class" },
  { id: "9", day: "tuesday", startHour: 12, endHour: 13, label: "Lunch Break", type: "break" },
  { id: "10", day: "tuesday", startHour: 13, endHour: 16, label: "Project Work", type: "project" },
  { id: "11", day: "tuesday", startHour: 16, endHour: 20, label: "Basketball", type: "basketball" },
  { id: "12", day: "tuesday", startHour: 20, endHour: 22, label: "Night Review", type: "review" },
  { id: "13", day: "wednesday", startHour: 6, endHour: 8, label: "Deep Work", type: "deep-work" },
  { id: "14", day: "wednesday", startHour: 8, endHour: 12, label: "Classes", type: "class" },
  { id: "15", day: "wednesday", startHour: 12, endHour: 13, label: "Lunch Break", type: "break" },
  { id: "16", day: "wednesday", startHour: 13, endHour: 16, label: "Project Work", type: "project" },
  { id: "17", day: "wednesday", startHour: 16, endHour: 20, label: "Basketball", type: "basketball" },
  { id: "18", day: "wednesday", startHour: 20, endHour: 22, label: "Night Review", type: "review" },
  { id: "19", day: "thursday", startHour: 6, endHour: 8, label: "Deep Work", type: "deep-work" },
  { id: "20", day: "thursday", startHour: 8, endHour: 12, label: "Classes", type: "class" },
  { id: "21", day: "thursday", startHour: 12, endHour: 13, label: "Lunch Break", type: "break" },
  { id: "22", day: "thursday", startHour: 13, endHour: 16, label: "Project Work", type: "project" },
  { id: "23", day: "thursday", startHour: 16, endHour: 20, label: "Basketball", type: "basketball" },
  { id: "24", day: "thursday", startHour: 20, endHour: 22, label: "Night Review", type: "review" },
  { id: "25", day: "friday", startHour: 6, endHour: 8, label: "Deep Work", type: "deep-work" },
  { id: "26", day: "friday", startHour: 8, endHour: 12, label: "Classes", type: "class" },
  { id: "27", day: "friday", startHour: 12, endHour: 13, label: "Lunch Break", type: "break" },
  { id: "28", day: "friday", startHour: 13, endHour: 16, label: "Project Work", type: "project" },
  { id: "29", day: "friday", startHour: 16, endHour: 20, label: "Basketball", type: "basketball" },
  { id: "30", day: "friday", startHour: 20, endHour: 22, label: "Night Review", type: "review" },
  { id: "31", day: "saturday", startHour: 8, endHour: 12, label: "Deep Work", type: "deep-work" },
  { id: "32", day: "saturday", startHour: 13, endHour: 17, label: "Project Work", type: "project" },
  { id: "33", day: "sunday", startHour: 9, endHour: 12, label: "Weekly Review", type: "review" },
  { id: "34", day: "sunday", startHour: 13, endHour: 16, label: "Light Work", type: "project" },
];
