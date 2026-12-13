"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/utils";

interface SegmentedControlProps {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps) {
  const activePillId = useId();

  return (
    <div
      className={cn(
        "relative flex w-full items-center rounded-lg p-1 transition-colors",
        className ? className : "bg-gray-100 dark:bg-gray-800"
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "relative flex h-8 flex-1 items-center justify-center text-sm font-medium transition-all duration-200 focus:outline-none",
            value === option.value
              ? "text-gray-900 dark:text-white"
              : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          )}
        >
          {value === option.value && (
            <motion.div
              layoutId={activePillId}
              className="absolute inset-0 rounded-md bg-white dark:bg-gray-700 shadow-sm"
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
            />
          )}
          <span className="relative z-10">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
