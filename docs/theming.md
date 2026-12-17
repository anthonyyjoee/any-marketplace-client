# Theming and branding

The whole look of the site comes from **design tokens** in one file, and everything brand-specific (name, logo, contact) comes from one config file. Components never contain raw colours, sizes or fonts, so a new look is a change to a few files, not a hunt through components.

## Where everything lives

| File | Controls |
| --- | --- |
| `src/theme/theme.css` | Every design token: colours, radius, spacing, typography, shadows, borders, motion, layout sizes. **The only place with raw values.** |
| `src/theme/presets/*.css` | Ready-made looks (`default`, `warm`, `minimal`, `bold`). Copy a preset's values into `theme.css` as a starting point. |
| `src/theme/fonts.ts` | Heading and body typefaces (`next/font`) |
| `src/theme/tokens.css` | Maps the tokens to Tailwind classes. No raw values; edit it only to add a new token. |
| `src/config/brand.ts` | Store name, tagline, logos, favicon, Open Graph image, SEO defaults, and the contact details and social links shown while the API can't be reached (the live ones are set in the admin) |
| `public/brand/` | `logo.svg`, `logo-dark.svg`, `favicon.ico`, `icon.png`, `og-image.png` |

The server has its own `src/config/brand.ts` for email and PDF invoice branding (name, logo URL, primary colour).

## How tokens flow

```
theme.css (CSS variables)  →  tokens.css (@theme mapping)  →  utility classes  →  components
--primary: oklch(…)            --color-primary            bg-primary          <Button>
--radius: 0.5rem               --radius-lg                rounded-lg          <Card>
--spacing: 0.25rem             spacing scale              p-4, gap-6          every layout
```

Tailwind's spacing scale is derived from the single `--spacing` unit, so changing it makes the whole UI denser or roomier at once. Tailwind's own colour palette and radius and shadow scales are removed, so only token classes exist: `bg-blue-600` doesn't even compile.

## Tokens

| Group | Tokens | What changing it does |
| --- | --- | --- |
| Colours (OKLCH) | `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--accent`, `--muted`, `--destructive`, `--success`, `--warning`, `--sale` (each with a `-foreground`), plus `--border`, `--input`, `--ring`, `--price` | Brand and UI colours. Every surface has a matching `-foreground` for the text placed on it |
| Radius | `--radius` (base); `rounded-sm`, `-md`, `-lg`, `-xl`, `-2xl` are derived from it (`rounded-full` stays round) | Sharp (`0`) to soft (`1rem`) everywhere |
| Spacing | `--spacing` (base unit, default `0.25rem`) | Overall density |
| Layout | `--container-max` (`max-w-page`), `--section-gap` (`py-section`), `--header-height` (`h-header`), `--control-height` (`h-control`) | Page width, rhythm between landing sections, header size, height of buttons and inputs |
| Typography | Typefaces in `fonts.ts` (`font-heading`, `font-sans`); `--font-weight-heading`, `--tracking-heading`, `--text-scale` | Typeface, heading weight and letter spacing, overall text size |
| Borders | `--border-width` | Hairline (`1px`) to bold (`2px`) outlines |
| Shadows | `--shadow-card`, `--shadow-popover` | Flat to elevated |
| Motion | `--duration-fast`, `--duration-normal`, `--ease` (`duration-fast`, `ease-brand`; plain `transition` uses `--duration-normal`) | Snappy to smooth transitions; turned off for users who prefer reduced motion |
| Dark mode | Same colour tokens under `.dark` (`dark:` variant) | Optional per preset (`default` and `minimal` have one) |

## Rules for components

1. Use only token-based classes: `bg-primary`, `text-muted-foreground`, `border-border`, `rounded-lg`, `shadow-card`, `font-heading`.
2. Never use Tailwind's raw palette (`bg-blue-600`, `text-gray-500`), hex/RGB values, or arbitrary values (`p-[13px]`, `text-[#333]`, `rounded-[6px]`). `npm run theme:check` (part of `npm run check`) fails on them.
3. Never hard-code the store name, logo path, phone number or social links; read the name and logo from `brand.ts`, and contact details and social links from the store profile (`getStoreProfile()`).
4. Need a value that doesn't exist? Add a token to `theme.css` and every preset, map it in `tokens.css`, instead of a one-off value.
5. Check new UI on the theme preview page (`/dev/theme`, available locally and on staging only) with at least two presets.

## Preview

`/dev/theme` renders every token and every `components/ui` component (buttons, inputs, cards, badges, dialogs, product card, price) so a new theme can be judged in one place. The accessibility tests check colour contrast, so a preset with unreadable text fails CI.
