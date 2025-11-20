import type { Db } from 'mongodb'
import type { PersonRecord } from '../../types/employee.js'
import type { Filter } from 'mongodb'
import { streamInsert } from '../../database/utils/streamInsert.js'
import { getMappedEmployee } from '../../utils/index.js'

function getEmployeeUpsertFilter(doc: PersonRecord): Filter<PersonRecord> {
  return {
    index: doc.index,
  }
}

export async function processEmployeeData(
  db: Db,
  filePath: string,
  batchSize: number = 100,
): Promise<number> {
  return streamInsert<PersonRecord>(
    db,
    'employees',
    filePath,
    getMappedEmployee,
    getEmployeeUpsertFilter,
    batchSize,
  )
}
