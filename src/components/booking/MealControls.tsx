import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { mealLabel, mealNames, type MealLine, type MealOptions } from '@/lib/mealPricing';

interface MealSelectionProps {
  options: MealOptions;
  selected: string[];
  onChange: (next: string[]) => void;
}

export const MealSelection: React.FC<MealSelectionProps> = ({ options, selected, onChange }) => {
  const availableMeals = mealNames.filter((m) => options[m].available);
  if (availableMeals.length === 0) return null;

  const toggle = (meal: (typeof mealNames)[number]) => {
    if (meal === 'breakfast' && options.breakfast.price === 0) return;
    onChange(selected.includes(meal) ? selected.filter((m) => m !== meal) : [...selected, meal]);
  };

  return (
    <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#223930] dark:bg-[#14251F]">
      <div className="flex items-center gap-2">
        <UtensilsCrossed className="h-4 w-4 text-[#D4653E]" />
        <h3 className="font-serif text-xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
          Meal Options
        </h3>
      </div>
      <p className="mt-1 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
        Optional per-guest, per-night dining selections.
      </p>

      <div className="mt-4 divide-y divide-[#ECE6DA] dark:divide-[#223930]">
        {availableMeals.map((meal) => {
          const opt = options[meal];
          const includedFree = meal === 'breakfast' && opt.price === 0;
          const isChecked = includedFree || selected.includes(meal);

          return (
            <button
              key={meal}
              type="button"
              onClick={() => toggle(meal)}
              className="flex min-h-[52px] w-full items-center justify-between gap-3 py-3 text-left"
              aria-pressed={isChecked}
            >
              <div>
                <p className="text-sm font-semibold text-[#172722] dark:text-[#F4EFE6]">
                  {mealLabel(meal)}
                </p>
                <p className="text-xs tabular-nums text-[#5B6963] dark:text-[#9DB0A8]">
                  {includedFree
                    ? 'Complimentary with your stay'
                    : `₹${opt.price.toLocaleString('en-IN')} / guest / night`}
                </p>
              </div>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-colors ${
                  isChecked
                    ? 'border-[#1A3B30] bg-[#1A3B30] text-white dark:border-[#D4653E] dark:bg-[#D4653E]'
                    : 'border-[#CBC2B3] bg-transparent dark:border-[#395549]'
                }`}
              >
                {isChecked ? '✓' : ''}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const MealBreakdown: React.FC<{ value: MealLine[] }> = ({ value }) => {
  if (!value.length) return null;
  return (
    <div className="space-y-1.5">
      {value.map((line) => (
        <div key={line.meal} className="flex justify-between text-xs text-[#5B6963] dark:text-[#9DB0A8]">
          <span>
            {mealLabel(line.meal)} ({line.quantity} × ₹{line.price.toLocaleString('en-IN')})
          </span>
          <span className="tabular-nums text-[#172722] dark:text-[#F4EFE6]">
            {line.total === 0 ? 'Free' : `₹${line.total.toLocaleString('en-IN')}`}
          </span>
        </div>
      ))}
    </div>
  );
};
