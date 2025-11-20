import {
  MongoClient,
  Db,
  type MongoClientOptions,
  type Document,
} from 'mongodb'

export class Database {
  private client: MongoClient | null = null
  private db: Db | null = null
  private connectionString: string
  private dbName: string

  constructor(connectionString: string, dbName: string) {
    this.connectionString = connectionString
    this.dbName = dbName
  }

  async connect(): Promise<void> {
    if (this.db && this.client) {
      return
    }

    const options: Partial<MongoClientOptions> = {
      maxPoolSize: 10,
      minPoolSize: 5,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      retryReads: true,
      retryWrites: true,
    }

    try {
      this.client = new MongoClient(this.connectionString, options)
      await this.client.connect()
      this.db = this.client.db(this.dbName)
      console.log('Successfully connected to MongoDB')
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error)
      throw error
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.close()
        console.log('MongoDB connection closed')
      } catch (error) {
        console.error('Error closing MongoDB connection:', error)
        throw error
      } finally {
        this.client = null
        this.db = null
      }
    }
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.')
    }
    return this.db
  }

  async find(
    collectionName: string,
    query: Record<string, unknown>,
  ): Promise<unknown[]> {
    const db = this.getDb()
    const collection = db.collection(collectionName)
    return collection.find(query).toArray()
  }

  async aggregate(
    collectionName: string,
    pipeline: Document[],
  ): Promise<unknown[]> {
    const db = this.getDb()
    const collection = db.collection(collectionName)
    return collection.aggregate(pipeline).toArray()
  }

  async count(
    collectionName: string,
    query: Record<string, unknown>,
  ): Promise<number> {
    const db = this.getDb()
    const collection = db.collection(collectionName)
    return collection.countDocuments(query)
  }

  async findOne(
    collectionName: string,
    query: Record<string, unknown>,
  ): Promise<unknown | null> {
    const db = this.getDb()
    const collection = db.collection(collectionName)
    return collection.findOne(query)
  }
}

