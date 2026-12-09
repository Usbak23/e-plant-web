export interface SelectionRangeResult {
  indices: number[]
  error?: string
}

/**
 * Parse a Word-style page/card range string (e.g. "15", "11-25", "1, 5, 11-25")
 * into sorted, deduplicated 1-based indices within [1, maxNumber].
 * @param {string} input Raw range string entered by the user.
 * @param {number} maxNumber Total number of available cards (upper bound).
 * @return {SelectionRangeResult} Parsed indices or an error message.
 */
export function parseSelectionRange(input: string, maxNumber: number): SelectionRangeResult {
  if (!Number.isInteger(maxNumber) || maxNumber < 1) {
    return { indices: [], error: 'Tidak ada kartu yang tersedia.' }
  }

  const trimmed = input.trim()
  if (!trimmed) {
    return { indices: [], error: 'Rentang kartu wajib diisi.' }
  }

  const parts = trimmed.split(',')
  const selected = new Set<number>()

  for (const rawPart of parts) {
    const part = rawPart.trim()
    if (!part) {
      return { indices: [], error: 'Format rentang tidak valid (terdapat pemisah koma kosong).' }
    }

    if (part.includes('-')) {
      const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/)
      if (!rangeMatch) {
        return {
          indices: [],
          error: 'Format rentang tidak valid. Gunakan angka dan tanda hubung (contoh: 11-25).',
        }
      }

      const start = Number(rangeMatch[1])
      const end = Number(rangeMatch[2])

      if (start < 1 || start > maxNumber || end < 1 || end > maxNumber) {
        return {
          indices: [],
          error: `Nomor kartu harus berada di antara 1 dan ${maxNumber}.`,
        }
      }

      if (start > end) {
        return {
          indices: [],
          error: `Rentang tidak valid: ${start}-${end} (angka awal lebih besar dari angka akhir).`,
        }
      }

      for (let i = start; i <= end; i += 1) {
        selected.add(i)
      }
    } else {
      if (!/^\d+$/.test(part)) {
        return {
          indices: [],
          error: 'Format nomor kartu tidak valid. Gunakan angka, koma, atau tanda hubung (contoh: 1, 5, 11-25).',
        }
      }

      const num = Number(part)
      if (num < 1 || num > maxNumber) {
        return {
          indices: [],
          error: `Nomor kartu harus berada di antara 1 dan ${maxNumber}.`,
        }
      }

      selected.add(num)
    }
  }

  const indices = Array.from(selected).sort((a, b) => a - b)
  return { indices }
}
