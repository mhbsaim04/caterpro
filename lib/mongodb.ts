import { MongoClient } from "mongodb"

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} must be configured to connect to MongoDB`)
  }
  return value
}

const mongoUri = requiredEnv("MONGODB_URI")

const mongoClient =
  globalThis.caterProMongoClient ??
  new MongoClient(mongoUri, { maxPoolSize: 10 })

if (process.env.NODE_ENV !== "production") {
  globalThis.caterProMongoClient = mongoClient
}

export async function connectToMongoDB(): Promise<MongoClient> {
  await mongoClient.connect()
  console.log("You successfully connected to MongoDB!")
  return mongoClient
}

// Call this only when your application terminates
export async function disconnectFromMongoDB(): Promise<void> {
  await mongoClient.close()
}

export const database = mongoClient.db(
  process.env.MONGODB_DB_NAME || "caterproDB"
)

declare global {
  var caterProMongoClient: MongoClient | undefined
}
