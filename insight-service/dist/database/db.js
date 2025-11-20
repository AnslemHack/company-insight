import { MongoClient, Db, } from 'mongodb';
export class Database {
    client = null;
    db = null;
    connectionString;
    dbName;
    constructor(connectionString, dbName) {
        this.connectionString = connectionString;
        this.dbName = dbName;
    }
    async connect() {
        if (this.db && this.client) {
            return;
        }
        const options = {
            maxPoolSize: 10,
            minPoolSize: 5,
            connectTimeoutMS: 30000,
            socketTimeoutMS: 45000,
            retryReads: true,
            retryWrites: true,
        };
        try {
            this.client = new MongoClient(this.connectionString, options);
            await this.client.connect();
            this.db = this.client.db(this.dbName);
            console.log('Successfully connected to MongoDB');
        }
        catch (error) {
            console.error('Failed to connect to MongoDB:', error);
            throw error;
        }
    }
    async disconnect() {
        if (this.client) {
            try {
                await this.client.close();
                console.log('MongoDB connection closed');
            }
            catch (error) {
                console.error('Error closing MongoDB connection:', error);
                throw error;
            }
            finally {
                this.client = null;
                this.db = null;
            }
        }
    }
    getDb() {
        if (!this.db) {
            throw new Error('Database not connected. Call connect() first.');
        }
        return this.db;
    }
    async find(collectionName, query) {
        const db = this.getDb();
        const collection = db.collection(collectionName);
        return collection.find(query).toArray();
    }
    async aggregate(collectionName, pipeline) {
        const db = this.getDb();
        const collection = db.collection(collectionName);
        return collection.aggregate(pipeline).toArray();
    }
    async count(collectionName, query) {
        const db = this.getDb();
        const collection = db.collection(collectionName);
        return collection.countDocuments(query);
    }
    async findOne(collectionName, query) {
        const db = this.getDb();
        const collection = db.collection(collectionName);
        return collection.findOne(query);
    }
}
//# sourceMappingURL=db.js.map