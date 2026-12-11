// Track numbers are printed with two digits: 1 becomes "01".
export function trackNumber(position) {
  return String(position).padStart(2, '0')
}
