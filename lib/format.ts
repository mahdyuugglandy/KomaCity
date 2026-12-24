export function formatMoney(amountMinor: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amountMinor / 100);
}

export function formatPlaytime(seconds: number | bigint) {
  const totalHours = Math.floor(Number(seconds) / 3600);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return days ? `${days}d ${hours}h` : `${hours}h`;
}
