import 'dotenv/config';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { initializeMongoConnection } from './database/core/index.js';
import { DataStreamJob } from './job/DataStreamJob.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
async function startStreamJob() {
    const connectionString = process.env.CONNECTION_URI ||
        process.env.MONGODB_URI ||
        process.env.MONGODB_CONNECTION_STRING ||
        '';
    const dbName = process.env.MONGODB_DATABASE_NAME ||
        process.env.MONGODB_DB_NAME ||
        process.env.MONGODB_DATABASE ||
        '';
    if (!connectionString || !dbName) {
        console.error('MongoDB connection string and database name are required');
        console.error('Please set CONNECTION_URI (or MONGODB_URI) and MONGODB_DATABASE_NAME (or MONGODB_DB_NAME) in your .env file');
        process.exit(1);
    }
    try {
        const db = await initializeMongoConnection(connectionString, dbName);
        // Get project root (go up from dist to project root, or use cwd if running from root)
        const projectRoot = __dirname.includes('dist')
            ? join(__dirname, '..')
            : process.cwd();
        const dataDir = join(projectRoot, 'src', 'data');
        const companyPath = join(dataDir, 'company.csv');
        const employeePath = join(dataDir, 'employee.csv');
        const jobPostingPath = join(dataDir, 'jobpostings.csv');
        const batchSize = 100;
        const job = new DataStreamJob(batchSize);
        await job.start(db, companyPath, employeePath, jobPostingPath);
        process.exit(0);
    }
    catch (error) {
        console.error('Error running stream job:', error);
        process.exit(1);
    }
}
startStreamJob();
//# sourceMappingURL=index.js.map