"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CustomAnswerInputProps {
  placeholder: string;
  onAdd: (value: string) => void;
}

export function CustomAnswerInput({ placeholder, onAdd }: CustomAnswerInputProps) {
  const [value, setValue] = useState("");

  function handleAdd() {
    const trimmed = value.trim().toLowerCase();
    if (trimmed) {
      onAdd(trimmed);
      setValue("");
    }
  }

  return (
    <div className="flex gap-2">
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
          }
        }}
      />
      <Button type="button" variant="outline" onClick={handleAdd}>
        Add
      </Button>
    </div>
  );
}
