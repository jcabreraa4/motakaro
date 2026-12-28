export function starredFirst<T>(records: T[], isStarred: (record: T) => boolean) {
  return [...records].sort((a, b) => Number(isStarred(b)) - Number(isStarred(a)));
}
