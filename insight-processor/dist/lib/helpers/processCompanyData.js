import { streamInsert } from '../../database/utils/streamInsert.js';
import { getMappedCompany } from '../../utils/index.js';
function getCompanyUpsertFilter(doc) {
    return {
        account_url: doc.account_url,
    };
}
export async function processCompanyData(db, filePath, batchSize = 100) {
    return streamInsert(db, 'companies', filePath, getMappedCompany, getCompanyUpsertFilter, batchSize);
}
//# sourceMappingURL=processCompanyData.js.map