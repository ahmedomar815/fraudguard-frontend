export function formatNumber(value) {
  return new Intl.NumberFormat().format(value);
}

export function money(amount, currency = 'EGP') {
  return `${currency} ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
