export const pad = (n: number) => String(n).padStart(2, '0')
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => ymd(new Date())
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (s: string, n: number) => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}
export const lastNDays = (n: number, end = today()) =>
  Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)))
export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const dowOf = (s: string) => parse(s).getDay()
export const fmtShort = (s: string) =>
  parse(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
export const fmtLong = (s: string) =>
  parse(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
