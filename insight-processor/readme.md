# Insight Processor

A data processing service that streams CSV data into MongoDB collections for company insights.

## Data Schema

The system processes three types of data into MongoDB collections:

### 1. Companies Collection (`companies`)

**Type:** `CompanyProfile`

**Schema:**
```typescript
{
  _id?: string
  account_url: string
  city: string
  country: string
  locality?: string
  crunchbase_url?: string
  linkedin_url?: string
  description?: string
  industry?: string
  founded_year?: number
  headcount?: number
  headcount_growth_12m?: number
  employee_count_by_country?: Record<string, number>
  created_at?: string
  updated_at?: string
}
```
**Upsert Key:** `account_url` (unique identifier)

### 2. Employees Collection (`employees`)
**Type:** `PersonRecord`

**Schema:**
```typescript
{
  _id: string
  account_url: string
  index: number
  title: string
  headline?: string
  summary?: string
  country?: string
  created_at?: string
  updated_at?: string
}
```

### 3. Job Postings Collection (`jobpostings`)

**Type:** `JobPosting`

**Schema:**
```typescript
{
  _id?: string
  account_url: string
  identifierId?: string
  job_post_data: {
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
    identifier?: {
      type?: string
      name?: string
      value?: string
    }
    baseSalary?: {
      minValue?: string | number
      maxValue?: string | number
      unitText?: string
    }
    jobLocation?: {
      type?: string
      address?: {
        type?: string
        addressCountry?: string
        addressLocality?: string
        addressRegion?: string | null
        streetAddress?: string | null
      }
      latitude?: number
      longitude?: number
    }
    applicantLocationRequirements?: {
      type?: string
      name?: string
    }
    educationRequirements?: {
      type?: string
      credentialCategory?: string
    }
    experienceRequirements?: {
      type?: string
      monthsOfExperience?: number
    }
    hiringOrganization?: {
      type?: string
      name?: string
      logo?: string
      sameAs?: string
    }
  }
  created_at?: string
  updated_at?: string
}
```

**Upsert Key:** `identifierId` (unique job posting identifier)

---

## Folder Structure

```
insight-processor/
├── src/                          # Source TypeScript files
│   ├── data/                     # CSV data files
│   │   ├── company.csv          # Company data source
│   │   ├── employee.csv         # Employee data source
│   │   └── jobpostings.csv      # Job posting data source
│   │
│   ├── database/                 # Database connection and utilities
│   │   ├── core/
│   │   │   └── index.ts         # MongoDB connection management
│   │   │                         # - Singleton connection pattern
│   │   │                         # - Connection pooling configuration
│   │   │                         # - Connection lifecycle management
│   │   │
│   │   └── utils/                # Database operation utilities
│   │       ├── streamInsert.ts  # Main streaming CSV to MongoDB function
│   │       │                     # - Reads CSV files in streams
│   │       │                     # - Processes data in batches
│   │       │                     # - Handles upsert operations
│   │       │
│   │       ├── processStreamData.ts  # Processes individual CSV rows
│   │       │                          # - Maps CSV rows to document format
│   │       │                          # - Batches documents for insertion
│   │       │
│   │       ├── processStreamEnd.ts   # Handles end of stream processing
│   │       │                          # - Flushes remaining batches
│   │       │                          # - Finalizes upsert operations
│   │       │
│   │       └── upsertBatch.ts        # Batch upsert operations
│   │                                 # - Performs bulk upserts to MongoDB
│   │
│   ├── job/                      # Job definitions
│   │   └── DataStreamJob.ts     # Main data streaming job
│   │                             # - Orchestrates processing of all CSV files
│   │                             # - Manages parallel processing
│   │                             # - Coordinates company, employee, job posting ingestion
│   │
│   ├── lib/                      # Business logic helpers
│   │   └── helpers/
│   │       ├── processCompanyData.ts    # Company data processing logic
│   │       │                              # - Defines company collection name
│   │       │                              # - Sets upsert filter (account_url)
│   │       │
│   │       ├── processEmployeeData.ts   # Employee data processing logic
│   │       │                              # - Defines employee collection name
│   │       │                              # - Sets upsert filter (_id)
│   │       │
│   │       └── processJobPostingData.ts # Job posting data processing logic
│   │                                     # - Defines jobpostings collection name
│   │                                     # - Sets upsert filter (identifierId)
│   │
│   ├── types/                    # TypeScript type definitions
│   │   ├── company.ts           # CompanyProfile interface
│   │   ├── employee.ts          # PersonRecord interface
│   │   └── jobposting.ts        # JobPosting and related interfaces
│   │
│   ├── utils/                    # Data mapping utilities
│   │   ├── getMappedCompany.ts  # Maps CSV row to CompanyProfile
│   │   │                         # - Transforms CSV data to typed objects
│   │   │                         # - Handles type conversions (strings to numbers)
│   │   │                         # - Parses JSON fields (employee_count_by_country)
│   │   │
│   │   ├── getMappedEmployee.ts # Maps CSV row to PersonRecord
│   │   │
│   │   ├── getMappedJobPosting.ts # Maps CSV row to JobPosting
│   │   │
│   │   └── index.ts             # Utility exports
│   │
│   └── index.ts                  # Application entry point
│                                 # - Initializes MongoDB connection
│                                 # - Locates CSV data files
│                                 # - Starts DataStreamJob
│
├── dist/                         # Compiled JavaScript output (generated)
│
├── package.json                  # Node.js dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
└── readme.md                     # This file
```

---

## Data Flow

1. **Entry Point** (`src/index.ts`)
   - Reads environment variables for MongoDB connection
   - Initializes database connection
   - Locates CSV files in `src/data/`
   - Instantiates and starts `DataStreamJob`

2. **Job Execution** (`src/job/DataStreamJob.ts`)
   - Processes all three CSV files in parallel
   - Each file processed by respective helper:
     - `processCompanyData` → `companies` collection
     - `processEmployeeData` → `employees` collection
     - `processJobPostingData` → `jobpostings` collection

3. **Data Processing** (`src/lib/helpers/process*.ts`)
   - Each processor:
     - Calls `streamInsert` with collection-specific configuration
     - Provides mapping function (`getMapped*`)
     - Defines upsert filter (unique identifier)

4. **Streaming & Mapping** (`src/database/utils/streamInsert.ts`)
   - Creates readable stream from CSV file
   - Parses CSV rows using `csv-parse`
   - Maps each row using provided mapping function
   - Batches documents (default: 100 per batch)
   - Performs upsert operations to prevent duplicates

5. **Data Mapping** (`src/utils/getMapped*.ts`)
   - Transforms CSV string values to typed objects
   - Handles type conversions (string → number, string → JSON)
   - Adds timestamps (`created_at`, `updated_at`)
   - Applies conditional field inclusion


## Usage
1. Set environment variables:
   - `CONNECTION_URI` or `MONGODB_URI`: MongoDB connection string
   - `MONGODB_DATABASE_NAME` or `MONGODB_DB_NAME`: Database name

2. Place CSV files in `src/data/`:
   - `company.csv`
   - `employee.csv`
   - `jobpostings.csv`

3. Run the processor:
   ```bash
   npm run build
   node dist/index.js
   ```

The processor will stream all CSV data into MongoDB collections, ready for querying by the `insight-service`.

