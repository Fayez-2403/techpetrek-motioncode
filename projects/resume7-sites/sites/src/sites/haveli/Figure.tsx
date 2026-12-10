// Rolling ledger figures (number-details + a ledger odometer). Every digit sits in a fixed-width slot holding a 0-9 strip
// that rolls to its new value; slots are keyed by their place from the right, so 1,06,500 -> 66,900 rolls the units,
// tens and hundreds and folds the lakh slot and its comma away. Indian grouping (en-IN), tabular by construction.
const MAX = 9;                                  // up to 9,99,99,999
const COMMA = new Set([3, 6, 9]);               // en-IN comma places, counted from the right over the formatted string
const fmt = new Intl.NumberFormat('en-IN');

export default function Figure({ value, dash = false, className = '' }: { value: number; dash?: boolean; className?: string }) {
  const zero = dash && value === 0;
  const chars = zero ? [] : fmt.format(value).split('').reverse();
  const slots = [];
  for (let i = MAX + 2; i >= 0; i--) {         // left to right: highest place first
    const c = chars[i];
    if (COMMA.has(i)) slots.push(<span key={i} className="od-c" data-on={c === ',' ? 1 : 0} aria-hidden="true">,</span>);
    else {
      const v = c && c !== ',' ? +c : 0;
      slots.push(
        <span key={i} className="od-d" data-on={c ? 1 : 0} aria-hidden="true">
          <span className="od-s" style={{ ['--v' as string]: v, ['--k' as string]: i }}>
            {'0123456789'.split('').map((d) => <span key={d}>{d}</span>)}
          </span>
        </span>,
      );
    }
  }
  return (
    <span className={`od${zero ? ' zero' : ''} ${className}`} aria-label={zero ? 'none' : `₹${fmt.format(value)}`} role="text">
      <span className="cur" aria-hidden="true">₹</span>
      {slots}
      <span className="od-dash" aria-hidden="true">—</span>
    </span>
  );
}
