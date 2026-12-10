import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { brand } from '@/config/brand';

import { PreviewFrame } from './_components/PreviewFrame';
import { Swatches } from './_components/Swatches';

const BUTTON_VARIANTS = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'destructive',
  'link',
] as const;
const BADGE_VARIANTS = [
  'default',
  'secondary',
  'outline',
  'destructive',
  'success',
  'warning',
  'sale',
] as const;
const RADII = [
  { name: 'sm', className: 'rounded-sm' },
  { name: 'md', className: 'rounded-md' },
  { name: 'lg', className: 'rounded-lg' },
  { name: 'xl', className: 'rounded-xl' },
  { name: '2xl', className: 'rounded-2xl' },
  { name: 'full', className: 'rounded-full' },
];
const SPACING = [
  { name: '1', className: 'w-1' },
  { name: '2', className: 'w-2' },
  { name: '4', className: 'w-4' },
  { name: '8', className: 'w-8' },
  { name: '16', className: 'w-16' },
  { name: '32', className: 'w-32' },
];
const TEXT_SIZES = [
  { name: 'xs', className: 'text-xs' },
  { name: 'sm', className: 'text-sm' },
  { name: 'base', className: 'text-base' },
  { name: 'lg', className: 'text-lg' },
  { name: 'xl', className: 'text-xl' },
  { name: '2xl', className: 'text-2xl' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export default function ThemePreviewPage() {
  return (
    <PreviewFrame>
      <main className="mx-auto flex max-w-page flex-col gap-12 px-4 py-10">
        <header className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- a plain preview of the logo file */}
          <img
            src={brand.assets.logo}
            alt={brand.name}
            className="h-10 w-auto self-start dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- a plain preview of the logo file */}
          <img
            src={brand.assets.logoDark}
            alt={brand.name}
            className="hidden h-10 w-auto self-start dark:block"
          />
          <h1 className="text-4xl">Theme preview</h1>
          <p className="text-muted-foreground">
            Every token and UI component. Switch presets above; edit src/theme/theme.css to change
            the live theme.
          </p>
        </header>

        <Section title="Colours">
          <Swatches />
        </Section>

        <Section title="Typography">
          <div className="flex flex-col gap-2">
            <h1 className="text-5xl">Heading one</h1>
            <h2 className="text-3xl">Heading two</h2>
            <h3 className="text-xl">Heading three</h3>
            {TEXT_SIZES.map(({ name, className }) => (
              <p key={name} className={className}>
                text-{name}: Kopi Gayo arabika, sangrai medium.
              </p>
            ))}
          </div>
        </Section>

        <Section title="Radius">
          <div className="flex flex-wrap gap-4">
            {RADII.map(({ name, className }) => (
              <div
                key={name}
                className={`flex size-20 items-center justify-center border bg-muted text-sm ${className}`}
              >
                {name}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Spacing">
          <div className="flex flex-col gap-2">
            {SPACING.map(({ name, className }) => (
              <div key={name} className="flex items-center gap-3 text-sm">
                <span className="w-8 text-muted-foreground">{name}</span>
                <span className={`h-3 rounded-sm bg-primary ${className}`} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            {BUTTON_VARIANTS.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Section>

        <Section title="Inputs and badges">
          <div className="grid max-w-md gap-3">
            <label className="grid gap-1.5 text-sm font-medium">
              Email
              <Input type="email" placeholder="nama@email.com" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Phone (invalid)
              <Input aria-invalid defaultValue="0812" />
            </label>
            <Input disabled placeholder="Disabled" aria-label="Disabled" />
            <div className="grid gap-1.5 text-sm font-medium">
              Variant
              <Select
                aria-label="Variant"
                defaultValue=""
                options={[
                  { value: '', label: 'Any option' },
                  {
                    label: 'Size',
                    options: [
                      { value: 'size-250', label: '250 g' },
                      { value: 'size-1000', label: '1 kg' },
                    ],
                  },
                  {
                    label: 'Grind',
                    options: [
                      { value: 'grind-whole', label: 'Whole bean' },
                      { value: 'grind-fine', label: 'Fine' },
                    ],
                  },
                ]}
              />
            </div>
            <div className="grid gap-1.5 text-sm font-medium">
              Category
              <Select
                aria-label="Category"
                defaultValue=""
                options={[
                  { value: '', label: 'All categories' },
                  { value: 'coffee', label: 'Coffee' },
                  { value: 'single-origin', label: 'Single origin', depth: 1 },
                  { value: 'tea', label: 'Tea' },
                  { value: 'gear', label: 'Brewing gear', disabled: true },
                ]}
              />
            </div>
            <label className="grid gap-1.5 text-sm font-medium">
              Description
              <Textarea placeholder="Ceritakan produk Anda" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {BADGE_VARIANTS.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant}
              </Badge>
            ))}
          </div>
        </Section>

        <Section title="Cards, shadows and dialog">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <Badge variant="sale">-20%</Badge>
                <CardTitle>Kopi Gayo 250 g</CardTitle>
                <CardDescription>Arabika, sangrai medium</CardDescription>
              </CardHeader>
              <CardContent className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-price">Rp 120.000</span>
                <span className="text-sm text-muted-foreground line-through">Rp 150.000</span>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Add to cart</Button>
              </CardFooter>
            </Card>
            <div className="flex flex-col gap-3 rounded-lg bg-popover p-6 shadow-popover">
              <p className="font-medium">shadow-popover</p>
              <p className="text-sm text-muted-foreground">Menus, popovers and dialogs.</p>
            </div>
            <div className="flex flex-col items-start gap-3 rounded-lg border p-6">
              <p className="font-medium">Dialog</p>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open dialog</Button>
                </DialogTrigger>
                <DialogContent closeLabel="Close">
                  <DialogHeader>
                    <DialogTitle>Remove from cart?</DialogTitle>
                    <DialogDescription>Kopi Gayo 250 g will leave your cart.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button variant="destructive">Remove</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </Section>
      </main>
    </PreviewFrame>
  );
}
