import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const variants: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  paused: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  completed: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  group: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  one_on_one: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
  makeup: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
};

type StatusBadgeProps = {
  status: string;
  label: string;
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent font-normal", variants[status])}
    >
      {label}
    </Badge>
  );
}
