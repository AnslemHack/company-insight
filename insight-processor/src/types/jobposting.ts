export interface JobIdentifier {
  type?: string
  name?: string
  value?: string
}

export interface BaseSalary {
  minValue?: string | number
  maxValue?: string | number
  unitText?: string
}

export interface JobLocation {
  type?: string
  address?: PostalAddress
  latitude?: number
  longitude?: number
}

export interface PostalAddress {
  type?: string
  addressCountry?: string
  addressLocality?: string
  addressRegion?: string | null
  streetAddress?: string | null
}

export interface ApplicantLocationRequirement {
  type?: string
  name?: string
}

export interface EducationRequirement {
  type?: string
  credentialCategory?: string
}

export interface ExperienceRequirement {
  type?: string
  monthsOfExperience?: number
}

export interface HiringOrganization {
  type?: string
  name?: string
  logo?: string
  sameAs?: string
}

export interface JobPostData {
  type?: string
  context?: string
  image?: string
  title: string
  description: string
  skills?: string
  industry?: string
  seniority?: string
  employmentType?: string
  jobLocationType?: string
  datePosted?: string
  validThrough?: string
  identifier?: JobIdentifier
  baseSalary?: BaseSalary
  jobLocation?: JobLocation
  applicantLocationRequirements?: ApplicantLocationRequirement
  educationRequirements?: EducationRequirement
  experienceRequirements?: ExperienceRequirement
  hiringOrganization?: HiringOrganization
}

export interface JobPosting {
  _id?: string
  account_url: string
  identifierId?: string
  job_post_data: JobPostData
  created_at?: string
  updated_at?: string
}
