export function inputClassName(error?: boolean): string {
  return error
    ? 'rounded-xl border-2 border-rose-500 bg-white px-4 py-3 text-base text-stone-900'
    : 'rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900';
}

export function amountInputClassName(error?: boolean): string {
  return error
    ? 'rounded-xl border-2 border-rose-500 bg-white px-4 py-3 text-lg text-stone-900'
    : 'rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg text-stone-900';
}

export function chipClassName(selected: boolean, error?: boolean): string {
  if (selected) return 'rounded-full bg-stone-900 px-3 py-2';
  if (error) return 'rounded-full border-2 border-rose-500 bg-white px-3 py-2';
  return 'rounded-full border border-stone-300 bg-white px-3 py-2';
}
