/**
 * Hero scan field — the atmosphere behind the opening statement.
 *
 * White dash lines stream across the right of the hero like data packets
 * crossing a wire, and faint columns of block characters flicker behind the
 * headline. Both are CSS-only, so nothing is added to the JS bundle.
 */

const DASHES = [
  { top: '8%', width: 260, duration: 7.4, delay: 0 },
  { top: '17%', width: 150, duration: 9.2, delay: 2.4 },
  { top: '26%', width: 340, duration: 8.1, delay: 5.1 },
  { top: '34%', width: 200, duration: 10.4, delay: 1.2 },
  { top: '43%', width: 120, duration: 7.8, delay: 6.6 },
  { top: '52%', width: 300, duration: 9.6, delay: 3.3 },
  { top: '61%', width: 170, duration: 8.6, delay: 7.9 },
  { top: '69%', width: 240, duration: 10.9, delay: 0.8 },
  { top: '77%', width: 130, duration: 7.2, delay: 4.6 },
  { top: '86%', width: 290, duration: 9.9, delay: 8.7 },
];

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

      {DASHES.map((dash) => (
        <span
          key={dash.top}
          className="scan-dash"
          style={
            {
              top: dash.top,
              width: dash.width,
              '--dash-duration': `${dash.duration}s`,
              '--dash-delay': `${dash.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
