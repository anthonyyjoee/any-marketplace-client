import { Inter, Plus_Jakarta_Sans } from 'next/font/google';

/*
 * The two typefaces of the theme. To change them, swap these imports for any font in
 * next/font/google (or next/font/local) and keep the variable names.
 */
const headingFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-heading-face',
  display: 'swap',
});

const bodyFont = Inter({
  subsets: ['latin'],
  variable: '--font-body-face',
  display: 'swap',
});

/** Class names that define the font variables; set on <html>. */
export const fontVariables = `${headingFont.variable} ${bodyFont.variable}`;
