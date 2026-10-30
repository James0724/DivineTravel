/**
 * Divine Travel Nest Safaris — Local MongoDB
 * Usage: npm run local:db   (leave it running in its own terminal)
 *
 * Starts a real mongod on 127.0.0.1:27017 with data persisted in
 * .local/mongo-data, using the binary that mongodb-memory-server downloads on
 * first run. No system-wide MongoDB install or Docker is required.
 */

import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server'

const PORT = Number(process.env.LOCAL_MONGO_PORT ?? 27017)
const DB_PATH = path.join(process.cwd(), '.local', 'mongo-data')

async function main() {
  await mkdir(DB_PATH, { recursive: true })

  const server = await MongoMemoryServer.create({
    instance: { port: PORT, ip: '127.0.0.1', dbPath: DB_PATH, storageEngine: 'wiredTiger' },
  })

  console.log(`Local MongoDB running at ${server.getUri()}`)
  console.log(`Data directory: ${DB_PATH}`)
  console.log('Press Ctrl+C to stop.')

  const shutdown = async () => {
    // doCleanup: false keeps the data directory between runs
    await server.stop({ doCleanup: false })
    process.exit(0)
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
