export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${
        checked
          ? 'border-violet-500 bg-gradient-to-r from-violet-500 to-indigo-500 shadow-[0_8px_24px_-12px_rgba(109,40,217,0.9)]'
          : 'border-slate-300 bg-slate-200 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
      } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
