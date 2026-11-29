import { formatInput } from '../utils/format';

// Input nominal Rupiah dengan pemisah ribuan otomatis. value = string terformat.
export default function AmountInput({ value, onChange, big, autoFocus, ...rest }) {
  return (
    <input
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      autoFocus={autoFocus}
      className={`field ${big ? 'font-display text-3xl font-bold' : 'text-right'}`}
      value={value}
      onChange={(e) => onChange(formatInput(e.target.value))}
      {...rest}
    />
  );
}
