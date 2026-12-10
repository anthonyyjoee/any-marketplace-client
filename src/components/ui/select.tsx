'use client';

import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import { useState } from 'react';
import type { Ref } from 'react';

import { cn } from '@/lib/utils';

export type SelectOption = {
  value: string;
  /** Already translated. */
  label: string;
  disabled?: boolean;
  /** Indents the option, e.g. a subcategory under its parent. */
  depth?: number;
};
export type SelectOptionGroup = { label: string; options: readonly SelectOption[] };
export type SelectItems = readonly (SelectOption | SelectOptionGroup)[];

type SelectProps = {
  id?: string;
  /** Sends the value with the form it is in, like a native select. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Options, or groups of them; an option with the value '' stands for "all" or "none". */
  options: SelectItems;
  /** Shown while nothing is chosen and no option has the value ''. */
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
  onBlur?: () => void;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

// Radix keeps '' for "nothing chosen", so an option whose value is '' goes by this one inside.
const EMPTY = '__empty__';
const INDENT = ['ps-2', 'ps-6', 'ps-10', 'ps-14'] as const;

const isGroup = (item: SelectOption | SelectOptionGroup): item is SelectOptionGroup =>
  'options' in item;
const flatten = (items: SelectItems): SelectOption[] =>
  items.flatMap((item) => (isGroup(item) ? item.options : [item]));

function Item({ option }: { option: SelectOption }) {
  return (
    <SelectPrimitive.Item
      value={option.value === '' ? EMPTY : option.value}
      disabled={option.disabled}
      className={cn(
        'relative flex w-full cursor-default items-center rounded-sm py-2 pr-8 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[state=checked]:font-medium',
        INDENT[Math.min(option.depth ?? 0, INDENT.length - 1)],
      )}
    >
      <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
      <span className="absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon aria-hidden className="size-4 text-primary" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

/**
 * A choice from a list, styled with the theme: the trigger looks like an input, the options open
 * in a popover with the chosen one checked. Keyboard and screen readers work as with a native
 * select (Radix Select); the value is a string, '' when nothing is chosen.
 */
export function Select({
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  disabled,
  className,
  ref,
  onBlur,
  ...triggerProps
}: SelectProps) {
  const [own, setOwn] = useState(defaultValue ?? '');
  const current = value ?? own;
  const all = flatten(options);
  const hasEmpty = all.some((option) => option.value === '');
  const chosen = all.find((option) => option.value === current);

  function change(next: string) {
    const changed = next === EMPTY ? '' : next;
    if (value === undefined) setOwn(changed);
    onValueChange?.(changed);
  }

  return (
    <SelectPrimitive.Root
      value={current === '' && hasEmpty ? EMPTY : current}
      onValueChange={change}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        ref={ref}
        onBlur={onBlur}
        className={cn(
          'flex h-control w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-base outline-ring transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[placeholder]:text-muted-foreground md:text-sm',
          className,
        )}
        {...triggerProps}
      >
        <span className="truncate">
          {/* The chosen label, rendered here too so the server's HTML already shows it. */}
          <SelectPrimitive.Value placeholder={placeholder}>{chosen?.label}</SelectPrimitive.Value>
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDownIcon aria-hidden className="size-4 shrink-0 opacity-60" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="relative z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-popover duration-fast data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <SelectPrimitive.ScrollUpButton className="flex h-6 cursor-default items-center justify-center text-muted-foreground">
            <ChevronUpIcon aria-hidden className="size-4" />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport className="p-1">
            {options.map((item, index) =>
              isGroup(item) ? (
                <SelectPrimitive.Group key={`group-${index}`}>
                  <SelectPrimitive.Label className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                    {item.label}
                  </SelectPrimitive.Label>
                  {item.options.map((option) => (
                    <Item key={option.value} option={option} />
                  ))}
                </SelectPrimitive.Group>
              ) : (
                <Item key={item.value} option={item} />
              ),
            )}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className="flex h-6 cursor-default items-center justify-center text-muted-foreground">
            <ChevronDownIcon aria-hidden className="size-4" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
