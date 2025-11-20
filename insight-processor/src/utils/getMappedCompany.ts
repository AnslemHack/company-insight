import type { CompanyProfile } from '../types/company.js'

export function getMappedCompany(row: Record<string, string>): CompanyProfile {
  const {
    account_url = '',
    city = '',
    country = '',
    locality = '',
    crunchbase_url = '',
    linkedin_url = '',
    description = '',
    industry = '',
    founded_year = '',
    headcount = '',
    headcount_growth_12m = '',
    employee_count_by_country = '',
  } = row

  const mappedCompanyDetails: CompanyProfile = {
    _id: account_url,
    account_url,
    city,
    country,
    ...(locality && { locality }),
    ...(crunchbase_url && { crunchbase_url }),
    ...(linkedin_url && { linkedin_url }),
    ...(description && { description }),
    ...(industry && { industry }),
    ...(founded_year && {
      founded_year: parseInt(founded_year, 10),
    }),
    ...(headcount && { headcount: parseInt(headcount, 10) }),
    ...(headcount_growth_12m && {
      headcount_growth_12m: parseFloat(headcount_growth_12m),
    }),
    ...(employee_count_by_country && {
      employee_count_by_country: JSON.parse(employee_count_by_country),
    }),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  return mappedCompanyDetails
}
