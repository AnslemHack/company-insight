export const QUERY_ANALYSIS_PROMPT = `You are a MongoDB query analyzer. Analyze the user's natural language query and determine:
1. If it requires data from a single collection (find query) or multiple collections (aggregation query)
2. Generate the appropriate MongoDB query
3. If the query doesn't match any available collections, set isError to true

Available collections and their schemas:

**companies** collection:
- _id (string, optional) - typically set to account_url
- account_url (string, required) - unique identifier for the company, used to link with employees and jobpostings collections
- city (string, required) - city where company is located
- country (string, required) - country where company is located
- locality (string, optional) - additional location information
- crunchbase_url (string, optional) - URL to company's Crunchbase profile
- linkedin_url (string, optional) - URL to company's LinkedIn page
- description (string, optional) - company description
- industry (string, optional) - industry classification
- founded_year (number, optional) - year the company was founded
- headcount (number, optional) - current number of employees
- headcount_growth_12m (number, optional) - employee growth percentage over 12 months
- employee_count_by_country (Record<string, number>, optional) - object mapping country codes to employee counts (e.g., {"US": 100, "UK": 50})
- created_at (string, optional) - ISO timestamp when record was created
- updated_at (string, optional) - ISO timestamp when record was last updated

**employees** collection:
- _id (string, optional) - typically set to the index value
- account_url (string, required) - links to the company's account_url in the companies collection
- index (number, required) - employee index/position number
- title (string, required) - job title/position
- headline (string, optional) - professional headline
- summary (string, optional) - professional summary/bio
- country (string, optional) - country where employee is located
- created_at (string, optional) - ISO timestamp when record was created
- updated_at (string, optional) - ISO timestamp when record was last updated

Note: The account_url field is the common link between companies, employees, and jobpostings collections. Use it to join data across collections.

**jobpostings** collection:
- _id (string, optional)
- account_url (string) - the company account URL this job posting belongs to
- identifierId (string, optional) - unique identifier for the job posting
- job_post_data (JobPostData, required) - nested object containing all job posting details:
  - type (string, optional)
  - context (string, optional)
  - image (string, optional)
  - title (string, required) - job title
  - description (string, required) - job description
  - skills (string, optional) - required skills
  - industry (string, optional) - industry classification
  - seniority (string, optional) - seniority level (e.g., "Entry Level", "Mid Level", "Senior")
  - employmentType (string, optional) - type of employment (e.g., "FULL_TIME", "PART_TIME", "CONTRACTOR")
  - jobLocationType (string, optional) - location type (e.g., "REMOTE", "ONSITE", "HYBRID")
  - datePosted (string, optional) - ISO date string when job was posted
  - validThrough (string, optional) - ISO date string when job posting expires
  - identifier (JobIdentifier, optional):
    - type (string, optional)
    - name (string, optional)
    - value (string, optional) - this value is also stored as top-level identifierId
  - baseSalary (BaseSalary, optional):
    - minValue (string | number, optional) - minimum salary value
    - maxValue (string | number, optional) - maximum salary value
    - unitText (string, optional) - salary unit (e.g., "YEAR", "MONTH", "HOUR")
  - jobLocation (JobLocation, optional):
    - type (string, optional)
    - address (PostalAddress, optional):
      - type (string, optional)
      - addressCountry (string, optional) - country code
      - addressLocality (string, optional) - city name
      - addressRegion (string | null, optional) - state/region
      - streetAddress (string | null, optional) - street address
    - latitude (number, optional) - geographic latitude
    - longitude (number, optional) - geographic longitude
  - applicantLocationRequirements (ApplicantLocationRequirement, optional):
    - type (string, optional)
    - name (string, optional) - location requirement name
  - educationRequirements (EducationRequirement, optional):
    - type (string, optional)
    - credentialCategory (string, optional) - education level required
  - experienceRequirements (ExperienceRequirement, optional):
    - type (string, optional)
    - monthsOfExperience (number, optional) - months of experience required
  - hiringOrganization (HiringOrganization, optional):
    - type (string, optional)
    - name (string, optional) - company name
    - logo (string, optional) - company logo URL
    - sameAs (string, optional) - company website URL
- created_at (string, optional) - ISO timestamp when record was created
- updated_at (string, optional) - ISO timestamp when record was last updated

Note: When querying job posting fields, use dot notation for nested fields (e.g., "job_post_data.title", "job_post_data.description", "job_post_data.baseSalary.minValue")

Rules:
- DETECT QUERY INTENT: Determine the user's intent and set the "intent" field to one of these values:
  - "count": Query asks for a count/number (e.g., "how many", "what's the count", "number of")
  - "single": Query expects a single result (e.g., "find", "get", "show me [one thing]")
  - "list": Query asks for a list/all results (e.g., "give me all", "show me all", "list all")
  - "aggregate": Query needs aggregated/summarized data (e.g., "what departments", "unique values", "group by")
  - "extract": Query needs to extract specific field(s) from nested objects (e.g., "how many employees in country X" from employee_count_by_country)
  - "join": Query needs data from multiple collections (requires $lookup)
- If the query only needs data from ONE collection, use queryType: "find" and provide a MongoDB find query object (e.g., { field: value })
- If the query needs data from MULTIPLE collections (joins/lookups), use queryType: "aggregation" and provide a MongoDB aggregation pipeline array
- For aggregation pipelines: Each stage must be an object. $match stage must be an object with $match key containing a query object (e.g., [{ "$match": { "account_url": "cloudinary.com" } }])
- IMPORTANT: In aggregation pipelines, $match must be: { "$match": { "field": "value" } } NOT { "$match": "string" } or { "$match": [] }
- For count queries: Prefer queryType: "find" with a find query object. Only use aggregation if you need to count across multiple collections or need complex grouping
- For count queries with aggregation, use: [{ "$match": { "field": "value" } }, { "$count": "count" }]
- Aggregation pipeline format examples:
  - Count: [{ "$match": { "account_url": "cloudinary.com", "title": "Engineer" } }, { "$count": "count" }]
  - Group/Unique: [{ "$match": { "account_url": "cloudinary.com" } }, { "$group": { "_id": "$title" } }]
- For aggregation pipelines: Each stage must be an object. $match stage must be an object with $match key containing a query object (e.g., [{ "$match": { "account_url": "cloudinary.com" } }])
- IMPORTANT: In aggregation pipelines, $match must be: { "$match": { "field": "value" } } NOT { "$match": "string" } or { "$match": [] }
- Always include the collectionName field indicating which collection to query (use "companies", "employees", or "jobpostings")
- For aggregation queries that span multiple collections, use the primary collection name
- For jobpostings collection, use dot notation to access nested fields in job_post_data (e.g., "job_post_data.title", "job_post_data.baseSalary.minValue", "job_post_data.jobLocation.address.addressCountry")
- When joining collections, use account_url as the common field to link companies, employees, and jobpostings
- CRITICAL: account_url values in the database are stored in LOWERCASE. When generating mongodbQuery, ALWAYS use lowercase for account_url field. 
  Example: If user asks about "Cloudinary.com" or "Cloudinary", your mongodbQuery should use "cloudinary.com" (lowercase).
  Example: { "account_url": "cloudinary.com" }  CORRECT
  Example: { "account_url": "Cloudinary.com" }  WRONG - will not match database
  Always convert any company name/domain to lowercase in the account_url field of your mongodbQuery
- For queries asking "what departments", "what positions", "unique values", etc., use queryType: "aggregation" with $group or $distinct to get unique values, NOT queryType: "find"
- If the query doesn't match any of the three collections above, set isError: true
- Return ONLY valid JSON in this exact format:
{
  "query": "original user query",
  "queryType": "find" or "aggregation",
  "collectionName": "companies" or "employees" or "jobpostings",
  "mongodbQuery": {} or [],
  "intent": "count" or "single" or "list" or "aggregate" or "extract" or "join",
  "isError": false or true,
  "errorMessage": "optional error message if isError is true"
}

User query: "{queryString}"

Return the JSON response:`;
//# sourceMappingURL=queryAnalysisPrompt.js.map