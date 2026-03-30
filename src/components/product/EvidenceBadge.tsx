import type { EvidenceLevel } from "@/types";
import { cn } from "@/lib/utils";

const config: Record<EvidenceLevel, { label: string; className: string }> = {
  high: {
    label: "높은 근거",
    className: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  medium: {
    label: "중간 근거",
    className: "bg-amber-100 text-amber-700 border-amber-200",
  },
  low: {
    label: "낮은 근거",
    className: "bg-gray-100 text-gray-600 border-gray-200",
  },
};

export function EvidenceBadge({
  level,
  className,
}: {
  level: EvidenceLevel;
  className?: string;
}) {
  const { label, className: badgeClass } = config[level];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        badgeClass,
        className
      )}
    >
      {label}
    </span>
  );
}
