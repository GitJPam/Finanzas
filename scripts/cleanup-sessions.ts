/**
 * Limpieza de sesiones expiradas
 * Ejecutar periódicamente: npx tsx scripts/cleanup-sessions.ts
 * O agregar a un cron job / endpoint /api/cron/cleanup
 */
import { db } from "../src/lib/db"

async function cleanupExpiredSessions() {
  const now = new Date()

  const result = await db.session.deleteMany({
    where: {
      expiresAt: { lt: now },
    },
  })

  console.log(`Sesiones expiradas eliminadas: ${result.count}`)
  await db.$disconnect()
}

cleanupExpiredSessions().catch((e) => {
  console.error(e)
  process.exit(1)
})
