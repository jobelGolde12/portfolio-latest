/**
 * Hero scan field — the atmosphere behind the opening statement.
 *
 * Faint columns of block characters sit behind the headline. Static and
 * CSS-only, so nothing is added to the JS bundle.
 */

const GLYPH_COLUMNS = [
  { left: '58%', top: '12%', text: '▓▒░\n│├─\n┌┴┐\n█▄▀' },
  { left: '72%', top: '58%', text: '░▒▓\n└─┤\n┌─┐\n▀▄█' },
  { left: '88%', top: '24%', text: '│▓│\n├─┤\n▒░▒\n▀█▄' },
];

export function ScanField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {GLYPH_COLUMNS.map((column) => (
        <span
          key={column.left}
          className="glyph-column hidden lg:block"
          style={{ left: column.left, top: column.top }}
        >
          {column.text}
        </span>
      ))}
    </div>
  );
}
