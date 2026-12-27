// Files Copied From the Page Bring Its Domain
export const sourceAttribute = {
  default: null,
  parseHTML: (element: HTMLElement) => element.getAttribute('src')?.replace(/^https?:\/\/[^/]+(?=\/api\/multimedia\/)/, '')
};
