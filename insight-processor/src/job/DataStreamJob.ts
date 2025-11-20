import type { Db } from 'mongodb'
import { processCompanyData } from '../lib/helpers/processCompanyData.js'
import { processEmployeeData } from '../lib/helpers/processEmployeeData.js'
import { processJobPostingData } from '../lib/helpers/processJobPostingData.js'

export class DataStreamJob {
  private batchSize: number

  constructor(batchSize: number = 100) {
    this.batchSize = batchSize
  }

  async start(
    db: Db,
    companyPath: string,
    employeePath: string,
    jobPostingPath: string,
  ): Promise<{ employees: number }> {
    console.log('Starting data stream job...')

    const [employees] = await Promise.all([
      processCompanyData(db, companyPath, this.batchSize),
      processEmployeeData(db, employeePath, this.batchSize),
      processJobPostingData(db, jobPostingPath, this.batchSize),
    ])

    console.log('Data stream job completed')
    return { employees }
  }
}
