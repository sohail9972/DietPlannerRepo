import { cn } from "@/lib/utils";

interface MacroRingProps {
  percentage: number;
  value: string;
  color: "primary" | "accent" | "error";
  className?: string;
}

export default function MacroRing({ percentage, value, color, className }: MacroRingProps) {
  const ringClass = {
    primary: "nutrition-ring",
    accent: "calories-ring", 
    error: "protein-ring"
  }[color];

  const textColor = {
    primary: "text-primary",
    accent: "text-accent",
    error: "text-error"
  }[color];

  return (
    <div className={cn("w-12 h-12 relative", className)}>
      <div className={cn("w-full h-full rounded-full", ringClass)}></div>
      <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
        <span className={cn("text-xs font-semibold", textColor)}>{value}</span>
      </div>
    </div>
  );
}
