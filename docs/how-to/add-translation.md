# How to add or change text

1. Pick a key in the area it belongs to: `product.addToCart`, `checkout.shippingTitle`, `errors.OUT_OF_STOCK`.
2. Add it to **both** `messages/id.json` and `messages/en.json`. Indonesian first; it's the default language.
3. Use it:
   - Server Component: `const t = await getTranslations('product');`
   - Client Component: `const t = useTranslations('product');`
4. Values: use ICU placeholders, never string concatenation: `"itemsInCart": "{count, plural, =0 {Keranjang kosong} other {# barang}}"`.
5. API error codes: every new code in the server's `codes.ts` needs an `errors.<CODE>` key here. Unknown codes fall back to `errors.INTERNAL_ERROR`.
6. Run `npm run i18n:check` (also part of `npm run check`) to catch missing keys.

Product names, descriptions and landing-page content are **not** in these files. They come from the API in both languages, edited by the admin.
