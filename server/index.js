import 'dotenv/config'
import app from './app.js'
import { ensureAdminHash } from './auth.js'

const port = Number(process.env.PORT || 8787)

await ensureAdminHash()

app.listen(port, () => {
  console.log(`Portfolio API running on http://127.0.0.1:${port}`)
})
