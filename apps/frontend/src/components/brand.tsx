import { Scissors } from "lucide-react";

export default function Brand() {
  return (
    <div className="flex items-center space-x-2">
      {/* <Scissors className="h-8 w-8 text-brand-600 dark:text-brand-600" /> */}
      <Scissors className="h-8 w-8 text-brand-600 dark:text-brand-400" />

      <span className="text-xl font-bold text-brand-600 dark:text-brand-600">
        Coiffuerly
      </span>
    </div>
  );
}
