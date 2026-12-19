"use client";

import { type ReactNode, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Select,
  Button,
  Label,
  SelectValue,
  Popover,
  ListBox,
  ListBoxItem,
} from "react-aria-components/Select";

type Item = { id: string | number; text: string; icon?: ReactNode };

export function ChoiceMenu({
  items,
  variant = "field",
  icon,
  modified,
}: {
  items: Item[];
  variant?: "field" | "status" | "month" | "year";
  icon?: ReactNode;
  modified?: boolean;
}) {
  return (
    <>
      <Button className={`choice-trigger ${variant}-trigger${modified ? " modified" : ""}`}>
        {icon}
        <SelectValue>{({ selectedText }) => selectedText}</SelectValue>
        <ChevronDown size={16} />
      </Button>
      <Popover
        className={`picker-panel choice-panel ${variant}-panel`}
        placement={variant === "status" ? "bottom end" : "bottom start"}
        offset={7}
        containerPadding={10}
      >
        <ListBox className="choice-options" items={items}>
          {({ id, text, icon }) => (
            <ListBoxItem id={id} textValue={text} className="choice-option">
              {({ isSelected }) => (
                <>
                  {icon}
                  <span>{text}</span>
                  {isSelected && <Check size={16} />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </>
  );
}

export function SelectField({
  label,
  name,
  options,
  initial,
  value,
  onChange,
  icon,
  disabled,
}: {
  label: string;
  name: string;
  options: Record<string, string>;
  initial?: string;
  value?: string;
  onChange?: (value: string) => void;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  const [modified, setModified] = useState(false);
  return (
    <Select
      className="choice-field"
      name={name}
      value={value}
      defaultValue={initial}
      isDisabled={disabled}
      onChange={(key) => {
        setModified(initial !== undefined && key !== initial);
        onChange?.(String(key));
      }}
    >
      <Label>{label}</Label>
      <ChoiceMenu
        icon={icon}
        modified={modified}
        items={Object.entries(options).map(([id, text]) => ({ id, text }))}
      />
    </Select>
  );
}
