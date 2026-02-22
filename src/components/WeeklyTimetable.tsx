import { useEffect, useState } from "react";
import { DAYS, DAY_LABELS, TimeBlock } from "@/lib/types";
import { getCurrentWeekStart, getTimeBlocks, getTimetableProgress, resetTimetableProgress, toggleTimetableBlockCompletion } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Check, RotateCcw } from "lucide-react";

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM to 10 PM

const TYPE_STYLES: Record<string, string> = {
  "deep-work": "bg-deep-work/20 border-deep-work/40 text-deep-work",
  "class": "bg-info/20 border-info/40 text-info",
  "basketball": "bg-primary/20 border-primary/40 text-primary",
  "review": "bg-success/20 border-success/40 text-success",
  "break": "bg-muted border-border text-muted-foreground",
  "project": "bg-warning/20 border-warning/40 text-warning",
};

export default function WeeklyTimetable() {
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [completedBlockIds, setCompletedBlockIds] = useState<string[]>([]);
  const [weekStart, setWeekStart] = useState<string>("");

  useEffect(() => {
    setBlocks(getTimeBlocks());
    const progress = getTimetableProgress();
    setCompletedBlockIds(progress.completedBlockIds);
    setWeekStart(progress.weekStart);
  }, []);

  const completedCount = completedBlockIds.length;
  const totalCount = blocks.length;

  const handleToggleBlock = (blockId: string) => {
    const updated = toggleTimetableBlockCompletion(blockId);
    setCompletedBlockIds(updated.completedBlockIds);
    setWeekStart(updated.weekStart);
  };

  const handleResetWeek = () => {
    const shouldReset = window.confirm("Reset all timetable checkmarks for this week?");
    if (!shouldReset) return;

    const reset = resetTimetableProgress();
    setCompletedBlockIds(reset.completedBlockIds);
    setWeekStart(reset.weekStart);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold">📅 Weekly Timetable</h1>
        <button
          onClick={handleResetWeek}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors w-fit"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Week
        </button>
      </div>

      <div className="text-muted-foreground text-sm">
        Your time-blocked schedule • Week of {weekStart || getCurrentWeekStart()} • {completedCount}/{totalCount} done
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(TYPE_STYLES).map(([type, style]) => (
          <span key={type} className={cn("text-xs px-2.5 py-1 rounded-full border font-medium capitalize", style)}>
            {type.replace("-", " ")}
          </span>
        ))}
      </div>

      {/* Timetable grid */}
      <div className="glass-card overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-8 border-b border-border">
            <div className="p-3 text-xs font-mono text-muted-foreground">Time</div>
            {DAYS.map(day => (
              <div key={day} className="p-3 text-sm font-semibold text-center">{DAY_LABELS[day]}</div>
            ))}
          </div>

          {/* Hours */}
          {HOURS.map(hour => (
            <div key={hour} className="grid grid-cols-8 border-b border-border/50 min-h-[48px]">
              <div className="p-2 text-xs font-mono text-muted-foreground flex items-start">
                {formatHour(hour)}
              </div>
              {DAYS.map(day => {
                const block = blocks.find(b => b.day === day && b.startHour <= hour && b.endHour > hour);
                const isStart = block?.startHour === hour;
                return (
                  <div key={day} className="p-1">
                    {block && isStart && (
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(block.id)}
                        className={cn(
                          "w-full rounded-md border px-2 py-1.5 text-left text-xs font-medium transition-all",
                          TYPE_STYLES[block.type] || "bg-muted",
                          completedBlockIds.includes(block.id) && "opacity-55 ring-1 ring-success/40"
                        )}
                        style={{ height: `${(block.endHour - block.startHour) * 48 - 8}px` }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className={cn("font-semibold", completedBlockIds.includes(block.id) && "line-through")}>
                            {block.label}
                          </div>
                          <span className={cn(
                            "mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded border",
                            completedBlockIds.includes(block.id)
                              ? "border-success bg-success text-success-foreground"
                              : "border-current/40"
                          )}>
                            {completedBlockIds.includes(block.id) && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                        <div className="opacity-70 text-[10px] mt-0.5">
                          {formatHour(block.startHour)} - {formatHour(block.endHour)}
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatHour(h: number): string {
  const period = h >= 12 ? "PM" : "AM";
  const hr = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hr}${period}`;
}
