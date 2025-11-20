import { streamInsert } from '../../database/utils/streamInsert.js';
import { getMappedEmployee } from '../../utils/index.js';
function getEmployeeUpsertFilter(doc) {
    return {
        index: doc.index,
    };
}
export async function processEmployeeData(db, filePath, batchSize = 100) {
    return streamInsert(db, 'employees', filePath, getMappedEmployee, getEmployeeUpsertFilter, batchSize);
}
//# sourceMappingURL=processEmployeeData.js.map