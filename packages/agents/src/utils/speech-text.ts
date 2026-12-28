// Leave Out What Makes No Sense Aloud
export function speechText(text: string) {
  return text
    .replace(/```[\s\S]*?(```|$)/g, '') // Code Blocks
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // Links Keep Their Label
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^[\s|:-]+$/gm, '') // Lines of Tables
    .replace(/[*_`#>|[\]]/g, ' ') // The Voice Acts What Is in Brackets
    .trim();
}
