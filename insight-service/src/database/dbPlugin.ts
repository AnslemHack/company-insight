import type { Plugin, Server } from '@hapi/hapi'
import { Database } from './db.js'

const connectionString = process.env.CONNECTION_URI || ''
const dbName = process.env.MONGODB_DATABASE_NAME || ''

const db = new Database(connectionString, dbName)

export const dbPlugin: Plugin<unknown> = {
  name: 'database',
  version: '1.0.0',
  register: async (server: Server) => {
    await db.connect()
    ;(server.plugins as { database: { db: Database } }).database = { db }
    server.decorate('server', 'db', () => db)
    server.decorate('request', 'db', () => db)
    server.events.on('stop', async () => {
      console.log('Server stopping, disconnecting from MongoDB...')
      await db.disconnect()
    })
  },
}

export { db }
