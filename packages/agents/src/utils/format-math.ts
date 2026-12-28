// Never Inside Code
const codePattern = /(```[\s\S]*?(?:```|$)|`[^`\n]*`)/;

// Formulas, Never Prices
const mathPattern = /(?<![\\$])\$([a-z]|(?![\s\d])[^$\n]*[\\^][^$\n]*(?<!\s))\$(?![$\d])/gi;

// Formulas Always Use Two Dollars
export function formatMath(text: string) {
  return text
    .split(codePattern)
    .map((part, index) => (index % 2 ? part : part.replace(mathPattern, (_, formula: string) => ['', formula, ''].join('$$'))))
    .join('');
}
