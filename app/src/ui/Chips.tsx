/** A row of big buttons standing in for a dropdown: one tap, nothing to read in a list. */
export function Chips<T extends string>(p: {
  label?: string;
  options: readonly T[];
  value: T | null;
  onPick: (v: T) => void;
  text: (v: T) => string;
  layout?: 'wrap' | 'scroll' | 'grid2' | 'grid3';
  round?: boolean;
}) {
  return (
    <div role="group" aria-label={p.label} class={`chips ${p.layout && p.layout !== 'wrap' ? p.layout : ''}`}>
      {p.options.map((o) => (
        <button type="button" key={o} class={`chip${p.round ? ' round' : ''}${p.value === o ? ' on' : ''}`} aria-pressed={p.value === o} onClick={() => p.onPick(o)}>
          {p.text(o)}
        </button>
      ))}
    </div>
  );
}
