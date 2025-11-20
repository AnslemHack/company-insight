import { MongoClient, Db, type MongoClientOptions } from 'mongodb';

class MongoDBConnection {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private connectionString: string;
  private dbName: string;
  private isConnecting: boolean = false;
  private connectionPromise: Promise<Db> | null = null;

  constructor(connectionString: string, dbName: string) {
    this.connectionString = connectionString;
    this.dbName = dbName;
  }

  async getDb(): Promise<Db> {
    if (this.db && this.client) {
      return this.db;
    }

    if (this.isConnecting && this.connectionPromise) {
      return this.connectionPromise;
    }

    this.isConnecting = true;
    this.connectionPromise = this._connect();

    try {
      this.db = await this.connectionPromise;
      this.isConnecting = false;
      this.connectionPromise = null;
      return this.db;
    } catch (error) {
      this.isConnecting = false;
      this.connectionPromise = null;
      throw error;
    }
  }

  private async _connect(): Promise<Db> {
    const options: Partial<MongoClientOptions> = {
      maxPoolSize: 10,
      minPoolSize: 5,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      retryReads: true,
      retryWrites: true,
    };

    const client = new MongoClient(this.connectionString, options);
    
    try {
      await client.connect();
      console.log('Successfully connected to MongoDB');
      
      this.client = client;
      const db = client.db(this.dbName);
      
      return db;
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    if (this.client) {
      try {
        await this.client.close();
        console.log('MongoDB connection closed');
      } catch (error) {
        console.error('Error closing MongoDB connection:', error);
        throw error;
      } finally {
        this.client = null;
        this.db = null;
        this.isConnecting = false;
        this.connectionPromise = null;
      }
    }
  }
}

let mongoConnection: MongoDBConnection | null = null;
export async function initializeMongoConnection(connectionString: string, dbName: string): Promise<Db> {
  if (!mongoConnection) {
    mongoConnection = new MongoDBConnection(connectionString, dbName);
  }
  return mongoConnection.getDb();
}

export async function getDb(): Promise<Db> {
  if (!mongoConnection) {
    throw new Error('MongoDB connection not initialized. Call initializeMongoConnection() first.');
  }
  return mongoConnection.getDb();
}

export { MongoDBConnection };


