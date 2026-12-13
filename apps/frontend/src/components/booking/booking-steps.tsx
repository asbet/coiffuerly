import { Progress } from "@/ui/progress";
import { cn } from "@/utils";
import { Check } from "lucide-react";
import { formatMessage, getMessages, type Messages } from "@/lib/i18n";

interface BookingStepsProps {
  currentStep: number;
  className?: string;
  messages?: Messages["booking"];
}

export function BookingSteps({
  currentStep,
  className,
  messages,
}: BookingStepsProps) {
  const t = messages ?? getMessages("en").booking;
  const progressPercent = (currentStep / 3) * 100;

  const steps = [
    { step: 1, title: t.steps.selectCoiffeur },
    { step: 2, title: t.steps.selectServices },
    { step: 3, title: t.steps.chooseDateTime },
  ];

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {formatMessage(t.stepOf, { current: currentStep, total: 3 })}
          </p>
        </div>
      </div>

      <Progress
        value={progressPercent}
        className="h-2 bg-brand-100 dark:bg-brand-950/40"
      />

      <div className="grid grid-cols-3 gap-2 pt-1 text-xs sm:text-sm">
        {steps.map(({ step, title }) => {
          const isDone = step < currentStep;
          const isCurrent = step === currentStep;

          return (
            <div
              key={step}
              className={cn(
                "flex items-center gap-2 transition-colors",
                isCurrent && "font-semibold text-brand-600 dark:text-brand-400",
                isDone && "text-muted-foreground",
                !isCurrent && !isDone && "text-muted-foreground/60",
              )}
            >
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  isCurrent &&
                    "bg-brand-600 text-white shadow-sm shadow-brand-200 dark:shadow-none",
                  isDone &&
                    "bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300",
                  !isCurrent && !isDone && "bg-muted text-muted-foreground",
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : step}
              </div>
              <span className="truncate">{title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
