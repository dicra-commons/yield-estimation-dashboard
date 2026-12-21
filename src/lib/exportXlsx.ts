import writeXlsxFile from 'write-excel-file/browser'

type Row = Record<string, unknown>

const isBlank = (v: unknown) => v === null || v === undefined || v === ''

/**
 * Write `rows` to an .xlsx download, one column per entry in `header`.
 *
 * Replaces SheetJS (`xlsx`): its npm distribution stopped at 0.18.5, which
 * carries two unfixed advisories, and the patched build is published only to
 * the vendor's own CDN. write-excel-file is on npm and pulls a single
 * dependency.
 *
 * Columns whose every non-blank value parses as a number are written as
 * numbers so Excel can still sum them; everything else is written as text.
 * Widths reproduce the old `!cols` auto-fit.
 */
export async function exportRowsToXlsx(
  rows: Row[],
  header: string[],
  fileName: string,
  sheet?: string,
): Promise<void> {
  const columns = header.map((key) => {
    const values = rows.map((r) => r[key])
    const numeric =
      values.some((v) => !isBlank(v)) &&
      values.every(
        (v) =>
          isBlank(v) ||
          (typeof v !== 'boolean' && !Number.isNaN(Number(v))),
      )

    return {
      header: key,
      width:
        Math.max(key.length, ...values.map((v) => String(v ?? '').length)) + 4,
      cell: (row: Row) => {
        const v = row[key]
        if (isBlank(v)) return null
        return numeric
          ? { value: Number(v), type: Number }
          : { value: String(v), type: String }
      },
    }
  })

  await writeXlsxFile(rows, { columns, sheet }).toFile(fileName)
}

/** The same workbook as a Blob, used to show the file size next to the export button. */
export async function xlsxBlobSize(rows: Row[], header: string[], sheet?: string): Promise<number> {
  if (rows.length === 0) return 0
  const columns = header.map((key) => ({
    header: key,
    cell: (row: Row) => {
      const v = row[key]
      if (isBlank(v)) return null
      return typeof v !== 'boolean' && !Number.isNaN(Number(v))
        ? { value: Number(v), type: Number }
        : { value: String(v), type: String }
    },
  }))
  const blob = await writeXlsxFile(rows, { columns, sheet }).toBlob()
  return blob.size
}

/** 6 KB, 1.2 MB: the wording used next to download controls. */
export function formatFileSize(bytes: number): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
