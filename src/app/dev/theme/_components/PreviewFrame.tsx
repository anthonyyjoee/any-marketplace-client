'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PRESETS = [
  { name: 'default', hasDark: true },
  { name: 'warm', hasDark: false },
  { name: 'minimal', hasDark: true },
  { name: 'bold', hasDark: false },
] as const;

type PresetName = (typeof PRESETS)[number]['name'] | 'current';

type PreviewFrameProps = { children: ReactNode };

/** Wraps the preview in a preset (or the live theme.css) and light or dark mode. */
export function PreviewFrame({ children }: PreviewFrameProps) {
  const [preset, setPreset] = useState<PresetName>('current');
  const [isDark, setIsDark] = useState(false);
  const presetInfo = PRESETS.find((item) => item.name === preset);
  const hasNoDark = isDark && presetInfo !== undefined && !presetInfo.hasDark;

  return (
    <div
      data-theme={preset === 'current' ? undefined : preset}
      className={cn('min-h-screen bg-background text-foreground', isDark && 'dark')}
    >
      <div className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-2 text-sm font-medium">Preset</span>
          {(['current', ...PRESETS.map((item) => item.name)] as const).map((name) => (
            <Button
              key={name}
              size="sm"
              variant={preset === name ? 'default' : 'outline'}
              aria-pressed={preset === name}
              onClick={() => setPreset(name)}
            >
              {name === 'current' ? 'theme.css' : name}
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            aria-pressed={isDark}
            onClick={() => setIsDark((value) => !value)}
          >
            {isDark ? 'Dark' : 'Light'}
          </Button>
        </div>
        {hasNoDark && (
          <p className="mx-auto max-w-page px-4 pb-3 text-sm text-muted-foreground">
            This preset has no dark mode, so it stays light.
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
