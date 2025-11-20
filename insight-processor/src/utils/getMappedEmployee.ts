import type { PersonRecord } from '../types/employee.js'

export function getMappedEmployee(row: Record<string, string>): PersonRecord {
  const {
    account_url = '',
    index = '0',
    title = '',
    headline = '',
    summary = '',
    country = '',
  } = row

  const indexNum = parseInt(index, 10)

  return {
    _id: index,
    account_url,
    index: indexNum,
    title,
    ...(headline && { headline }),
    ...(summary && { summary }),
    ...(country && { country }),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}
