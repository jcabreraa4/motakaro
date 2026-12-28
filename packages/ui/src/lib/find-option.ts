export interface Option<T extends string = string> {
  value: T;
  label: string;
}

// The Url Can Have Any Text
export function findOption<T extends string>(options: Option<T>[], value: string) {
  return options.find((option) => option.value === value)?.value;
}
