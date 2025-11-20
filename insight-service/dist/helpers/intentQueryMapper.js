const intentQueryMap = {
    count: async (db, collectionName, query) => {
        const findQuery = query;
        const count = await db.count(collectionName, findQuery);
        return { count };
    },
    single: async (db, collectionName, query) => {
        const findQuery = query;
        const result = await db.findOne(collectionName, findQuery);
        return result || null;
    },
    list: async (db, collectionName, query, queryResult) => {
        if (queryResult.queryType === 'aggregation') {
            const pipeline = query;
            return db.aggregate(collectionName, pipeline);
        }
        else {
            const findQuery = query;
            return db.find(collectionName, findQuery);
        }
    },
    aggregate: async (db, collectionName, query) => {
        const pipeline = query;
        return db.aggregate(collectionName, pipeline);
    },
    extract: async (db, collectionName, query, queryResult) => {
        if (queryResult.queryType === 'aggregation') {
            const pipeline = query;
            return db.aggregate(collectionName, pipeline);
        }
        else {
            const findQuery = query;
            return db.find(collectionName, findQuery);
        }
    },
    join: async (db, collectionName, query) => {
        const pipeline = query;
        return db.aggregate(collectionName, pipeline);
    },
};
export function getQueryExecutorBasedOnIntent(intent) {
    const executor = intentQueryMap[intent];
    if (executor) {
        return executor;
    }
    return intentQueryMap.list;
}
//# sourceMappingURL=intentQueryMapper.js.map