import { neon } from '@neondatabase/serverless'

const connectionString = import.meta.env.VITE_NEON_DATABASE_URL || "postgresql://neondb_owner:npg_ow0Xy1YkhBSO@ep-fancy-sunset-bmnm0h8l-pooler.c-18.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

export const sql = neon(connectionString)
export const neonConfigured = Boolean(connectionString)
export const neonMissingVariables = []
