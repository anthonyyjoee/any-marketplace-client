'use client';

import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { Input } from '@/components/ui/input';

import { SEARCH_DEBOUNCE_MS } from '../admin-shell.constants';

type SearchBoxProps = {
  /** Already translated; read by screen readers and shown as the placeholder. */
  label: string;
  defaultValue: string;
  onSearch: (query: string) => void;
};

/** Searches as the admin types, after a short pause, and at once on Enter. */
export function SearchBox({ label, defaultValue, onSearch }: SearchBoxProps) {
  const [value, setValue] = useState(defaultValue);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const pending = timer;
    return () => clearTimeout(pending.current);
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(next.trim()), SEARCH_DEBOUNCE_MS);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearTimeout(timer.current);
    onSearch(value.trim());
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full md:max-w-xs">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={handleChange}
        className="pl-9"
      />
    </form>
  );
}
