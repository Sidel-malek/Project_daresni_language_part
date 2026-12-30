"use client";

import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export default function RadioCards({ control, name, options, label, className, onChange }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <RadioGroup
              aria-label={label}
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                onChange?.(value);
              }}
              className={cn("gap-3", className)}
            >
              {options.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex items-center justify-between p-5 rounded-lg ring-2 cursor-pointer text-sm",
                    field.value === option.value ? "ring-primary" : "ring-gray-300"
                  )}
                >
                  {option.label}
                  <RadioGroupItem value={option.value} />
                </label>
              ))}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
