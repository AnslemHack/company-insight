import type { Db } from 'mongodb'
import type { JobPosting } from '../../types/jobposting.js'
import type { Filter } from 'mongodb'
import { streamInsert } from '../../database/utils/streamInsert.js'
import { getMappedJobPosting } from '../../utils/index.js'

function getJobPostingUpsertFilter(doc: JobPosting): Filter<JobPosting> {
  return {
    ...(doc.identifierId && { identifierId: doc.identifierId }),
    account_url: doc.account_url,
  }
}

export async function processJobPostingData(
  db: Db,
  filePath: string,
  batchSize: number = 100,
): Promise<number> {
  return streamInsert<JobPosting>(
    db,
    'jobpostings',
    filePath,
    (row) => {
      const mappedJobPostings = getMappedJobPosting(row)
      if (!mappedJobPostings) {
        const accountUrl = row.account_url || 'unknown'
        throw new Error(
          `Skipping invalid job posting row for account: ${accountUrl}. Missing required fields (account_url, job_post_data, title, or description) or invalid JSON.`,
        )
      }
      return mappedJobPostings
    },
    getJobPostingUpsertFilter,
    batchSize,
    {
      quote: '"',
      escape: '"',
      bom: true,
    },
  )
}
