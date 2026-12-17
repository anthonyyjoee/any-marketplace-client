# How to rebrand the store for a new client

Goal: a new look and identity by changing the files below, with no component edits. See [theming](../theming.md) for how tokens work.

## Look and feel

1. **Theme:** pick the closest preset in `src/theme/presets/`, copy its values into `src/theme/theme.css` (keeping the `:root` and `.dark` selectors there), then adjust:
   - colours: `--primary`, `--secondary`, `--accent` and their `-foreground` pairs first, then `--background`, `--foreground`, `--muted`, `--border`;
   - shape: `--radius`, `--border-width`, `--shadow-card`;
   - density: `--spacing`, `--control-height`, `--section-gap`, `--container-max`.
2. **Fonts:** change the two `next/font` imports in `src/theme/fonts.ts` (heading and body), keeping their variable names. Adjust `--font-weight-heading` and `--tracking-heading` if needed.
3. **Check it:** open `/dev/theme` locally and look at every component in light (and dark, if used) mode.

## Identity

4. **Brand config:** update `src/config/brand.ts`: name, tagline, SEO title template and default descriptions in both languages, plus the contact details and social links the store falls back to while the API can't be reached.
5. **Assets:** replace the files in `public/brand/` with the same file names (logo, dark logo, favicon, icon, Open Graph image).
6. **Server branding:** update the server's `src/config/brand.ts` (name, logo URL, primary colour) so emails and PDF invoices match.

## Content

7. **Landing page, products, categories, contact details and social links:** entered by the client in the admin dashboard (Settings → Store for the contact details and social links), no code changes.
8. **Legal pages:** replace the text of Terms, Privacy, Refund and Shipping.
9. **Interface text:** only if the client wants a different tone, edit `messages/id.json` and `messages/en.json`.

## Verify

10. `npm run check` (includes `theme:check`), then the Playwright tests (they include the contrast checks).
11. A mobile Lighthouse run on the landing and product pages.

Typical rebrand: steps 1–6 only, which touches `theme.css`, `fonts.ts`, `brand.ts` (client and server) and `public/brand/`.
