import type { Db } from 'mongodb'
import type { CompanyProfile } from '../../types/company.js'
import type { Filter } from 'mongodb'
import { streamInsert } from '../../database/utils/streamInsert.js'
import { getMappedCompany } from '../../utils/index.js'

function getCompanyUpsertFilter(doc: CompanyProfile): Filter<CompanyProfile> {
  return {
    account_url: doc.account_url,
  }
}

export async function processCompanyData(
  db: Db,
  filePath: string,
  batchSize: number = 100,
): Promise<number> {
  return streamInsert<CompanyProfile>(
    db,
    'companies',
    filePath,
    getMappedCompany,
    getCompanyUpsertFilter,
    batchSize,
  )
}
