import { processCompanyData } from '../lib/helpers/processCompanyData.js';
import { processEmployeeData } from '../lib/helpers/processEmployeeData.js';
import { processJobPostingData } from '../lib/helpers/processJobPostingData.js';
export class DataStreamJob {
    batchSize;
    constructor(batchSize = 100) {
        this.batchSize = batchSize;
    }
    async start(db, companyPath, employeePath, jobPostingPath) {
        console.log('Starting data stream job...');
        const [employees] = await Promise.all([
            processCompanyData(db, companyPath, this.batchSize),
            processEmployeeData(db, employeePath, this.batchSize),
            processJobPostingData(db, jobPostingPath, this.batchSize),
        ]);
        console.log('Data stream job completed');
        return { employees };
    }
}
//# sourceMappingURL=DataStreamJob.js.map