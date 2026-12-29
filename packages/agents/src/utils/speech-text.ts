// Only Readable Text
export function speechText(text: string) {
  return text
    .replace(/```[\s\S]*?(```|$)/g, '') // Code Blocks
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // Keep Link Labels
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^[\s|:-]+$/gm, '') // Lines of Tables
    .replace(/[*_`#>|[\]]/g, ' ') // Brackets Are Acted
    .trim();
}
