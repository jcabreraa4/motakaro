// Code Stays as It Is, Also While It Is Being Written
const codePattern = /(```[\s\S]*?(?:```|$)|`[^`\n]*`)/;

// One Letter, or a Formula With Commands or Powers, Never a Price
const mathPattern = /(?<![\\$])\$([a-z]|(?![\s\d])[^$\n]*[\\^][^$\n]*(?<!\s))\$(?![$\d])/gi;

// Formulas Always Use Two Dollars
export function formatMath(text: string) {
  return text
    .split(codePattern)
    .map((part, index) => (index % 2 ? part : part.replace(mathPattern, (_, formula: string) => ['', formula, ''].join('$$'))))
    .join('');
}
