export type EmployeeCountByCountry = Record<string, number>;

export interface CompanyProfile {
  _id?: string;
  account_url: string;

  city: string;
  country: string;
  locality?: string;

  crunchbase_url?: string;
  linkedin_url?: string;

  description?: string;
  industry?: string;

  founded_year?: number;
  headcount?: number;
  headcount_growth_12m?: number;

  employee_count_by_country?: EmployeeCountByCountry;

  created_at?: string;
  updated_at?: string;
}
