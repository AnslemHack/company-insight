# Insight Service

A Hapi.js-based service that provides natural language querying capabilities for company insights using OpenAI and MongoDB.
## Prerequisites

- Node.js (v18 or higher)
- MongoDB database
- OpenAI API key

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the project:
```bash
npm run build
```

## Configuration
1. Copy the `.env.example` file to `.env`:
2. Update the `.env` file with your configuration:
   - `CONNECTION_URI`: Your MongoDB connection string
   - `MONGODB_DATABASE_NAME`: The name of your MongoDB database
   - `OPENAI_AI_KEY`: Your OpenAI API key
   - `PORT`: Server port (default: 3000)
   - `HOST`: Server host (default: localhost)

## Usage
The server will start on `http://localhost:3000`
## API Endpoints

### POST /query

Query the database using natural language.

**Request Body:**
```json
{
  "query": "How many employees work at TechCorp?"
}
```
**Response:**
```json
{
  "success": true,
  "query": "How many employees work at TechCorp?",
  "response": "There are 150 employees working at TechCorp."
}
```

## Project Structure

```
insight-service/
├── src/
│   ├── database/        # Database connection and plugin
│   ├── handlers/        # Request handlers
│   ├── helpers/         # Utility functions and prompts
│   ├── routes/          # API route definitions
│   └── servicecaller/   # External service integrations (OpenAI)
└── dist/                # Compiled JavaScript output
```

## Scripts

- `npm run dev`  Start development server with hot-reload
- `npm run build`  Compile TypeScript to JavaScript
- `npm run clean` Remove compiled files
- `npm run build:clean`Clean and rebuild

## Notes

 The service requires data to be loaded into MongoDB first. run the `insight-processor` job to load CSV data.
 The server port and host can be configured via `PORT` and `HOST` environment variables (defaults: 3000 and localhost).

## MY THOUGHT PROCESS

Given the nested structure of the company data and time constraint of this project, I have resorted to using a MongoDB database which streams the CSV data, processes it, and stores it in the database. There were trade-offs considering this (NoSQL) over a SQL database which could have inherently handled the data relationships and returned an LLM-generated query to the database without any need for further processing.

With that being said, I have approached this problem first of all by creating a cron job which processes and ingests this data separately. The need for the job processor was essential as we would need a way to ingest the amount of data to the database. The context of the data schema can be found in the insight-processor job.

Once the data has been successfully processed and ingested into the database, the insight service opens up a `/query` POST endpoint which receives a JSON body of `{query:"user query"}`. With this, I created an LLM service caller which accepts a prompt, given the database schema context, and the query to generate a suitable MongoDB query for this. I understood the complexity of returning this query, as a user query might require a complex lookup (JOIN) between tables which might be harder to interpret by the database. So I also added a prompt to return the type of lookup. For example, "how many users work for cloudinfo.com" - the LLM is able to identify that this would require a find method and then returns the method as find with the find query.

This gives me a base start to query the database and fetch that result. With the need for returning back the response in natural language, there is a need for another LLM transcription on the data which entailed another request. However, because I am mindful of the amount of data being sent back to LLM for processing for limitation reasons, I have structured my first response to consider the intent of the query and map it to the appropriate query type, e.g. "find that returns a count" or "find that returns the result". For example, "how many users work for cloud.com"? it should map the intent as count. This is then sent to the LLM to reprocess and generate an appropriate response in natural language which the user sees. A better implementation would be with SQL as there would be no need to unnecessarily map query to intent.

# Sample Queries to Ask
Here are some example queries you can try:

1. "How many employees work at TechCorp"
2. "What companies are located in San Francisco"
3. "Show me all job postings for software engineers"
4. "Which companies were founded after 2010"
5. "How many employees does cloudinary.com have in United States"
6. "What departments is vibracoustic.com hiring in"
8. "What job titles does cloudinary.com have open in United Kingdom"
10. "What is the salary range for Solutions Architect positions at cloudinary.com"


**Production Environment Considerations - Maximizing Performance and Minimizing Roundtrips:**

In a production environment, I would optimize this architecture to significantly reduce roundtrips and improve performance through several key strategies:

1. **Caching Layer Implementation:**
   - Implement a multi-tier caching strategy using Redis for query intent caching and result caching
   - Cache frequently asked queries and their MongoDB query translations to avoid LLM calls for similar queries
   - Cache database query results with appropriate TTLs based on data volatility
   - Use semantic similarity hashing to match user queries to cached intents, reducing LLM roundtrips by 60-80% for common queries

2. **LLM Call Optimization:**
   - Implement a query intent classifier (fine-tuned smaller model or rule-based) to handle simple queries without LLM calls
   - Pre-generate common query templates and use LLM only for complex/novel queries
   - Implement request queuing and batching to optimize API rate limits and costs

3. **Database Query Optimization:**
   - Create strategic indexes on frequently queried fields (company names, employee IDs, job posting IDs)
   - Implement connection pooling with appropriate pool sizes based on load
   - Implement query result pagination to limit data transfer

4. **Response Generation Optimization:**
   - For simple queries (counts, aggregations), use template-based responses instead of LLM transcription
   - Only use LLM for natural language generation when the result set is complex or requires interpretation

6. **Performance Monitoring:**
   - Add distributed tracing (OpenTelemetry) to identify bottlenecks in the request pipeline
   - Implement metrics for LLM call latency, cache hit rates, and database query performance
   - Set up alerting for slow queries and high error rates

7. **Scalability Considerations:**
   - Implement horizontal scaling with load balancers
   - Use read replicas for MongoDB to distribute query load
   - Implement rate limiting and request throttling to protect downstream services
   - Use CDN for static responses and frequently accessed data
   - Consider implementing a GraphQL layer for more efficient data fetching

These optimizations would reduce average response time from ~2-3 seconds to ~200-500ms for cached queries, and from ~5-8 seconds to ~1-2 seconds for uncached complex queries, while significantly reducing API costs and improving system reliability.

**USE OF AI** --NOTE
AI has been used for research purpose, identifying grammar errors  in the readme and designing the folder structure ui in the readme


