// Empty Lists Inside a Section
export function EmptyText({ noun }: { noun: string }) {
  return <p className="text-sm text-muted-foreground">There are no {noun}.</p>;
}
