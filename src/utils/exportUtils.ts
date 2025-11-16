export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateCSV<T extends Record<string, unknown>>(
  data: T[],
  headers?: Partial<Record<keyof T, string>>
): string {
  if (data.length === 0) return '';

  const keys = Object.keys(data[0]) as (keyof T)[];
  const headerRow = headers
    ? keys.map((key) => headers[key] || String(key)).join(',')
    : keys.map((key) => String(key)).join(',');

  const rows = data.map((row) =>
    keys
      .map((key) => {
        const value = row[key];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        const stringValue = String(value);
        // Escape quotes and wrap in quotes if contains comma, quote, or newline
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      })
      .join(',')
  );

  return [headerRow, ...rows].join('\n');
}

export function generateJSON<T>(data: T[]): string {
  return JSON.stringify(data, null, 2);
}

export function getTimestamp(): string {
  const now = new Date();
  return now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
}
