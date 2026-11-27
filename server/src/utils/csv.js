export function csvRow(values) {
  return values.map(value => {
    if (typeof value === 'number') return String(value)
    const text = String(value ?? '')
    const safe = /^[\s\uFEFF]*[=+\-@＝＋－＠\t\r\n]/u.test(text) ? `'${text}` : text
    return `"${safe.replaceAll('"', '""')}"`
  }).join(',')
}
