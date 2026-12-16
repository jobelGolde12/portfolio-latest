interface BracketTreeProps {
  items: string[];
  className?: string;
}

/**
 * Bracket Tree List — a vertical hairline spine with a short branch and a
 * 10px square marker for every row. Rows sit roughly 48px apart.
 */
export function BracketTree({ items, className }: BracketTreeProps) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li
          key={item}
          className="bracket-tree-item flex min-h-12 items-center text-base leading-[1.63] text-text-secondary"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
