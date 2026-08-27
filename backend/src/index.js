import 'dotenv/config'
import { randomBytes } from 'crypto'
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// --- Auto-generate INTERNAL_API_SECRET if missing ---
// This runs once on first startup. The generated secret is written back to .env
// so it persists across restarts. The value is never logged.
if (!process.env.INTERNAL_API_SECRET) {
  const secret = randomBytes(32).toString('hex')
  process.env.INTERNAL_API_SECRET = secret

  try {
    const __dir = dirname(fileURLToPath(import.meta.url))
    const envPath = resolve(__dir, '../../.env')
    let envContent = readFileSync(envPath, 'utf8')
    // Replace blank or missing INTERNAL_API_SECRET line
    if (/^INTERNAL_API_SECRET=\s*$/m.test(envContent)) {
      envContent = envContent.replace(/^INTERNAL_API_SECRET=\s*$/m, `INTERNAL_API_SECRET=${secret}`)
    } else {
      envContent += `\nINTERNAL_API_SECRET=${secret}\n`
    }
    writeFileSync(envPath, envContent, 'utf8')
    console.log('[startup] INTERNAL_API_SECRET generated and saved to .env')
  } catch (err) {
    // Non-fatal: secret is set in memory for this process even if file write fails
    console.warn('[startup] Could not persist INTERNAL_API_SECRET to .env:', err.message)
  }
}

import { app } from './app.js'
import { fetchAllJobs } from './services/jobSources.js'
import { supabase } from './lib/supabase.js'


const PORT = process.env.PORT || 3001

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JobFit backend running on port ${PORT}`)

  // Initial sync on startup - batch upsert
  fetchAllJobs()
    .then(async (jobs) => {
      const validJobs = jobs.filter(j => j && j.source_id && j.title)
      if (validJobs.length === 0) {
        console.warn('No valid jobs found during initial sync')
        return
      }
      const BATCH_SIZE = 50
      let synced = 0
      const dedupedJobs = [...new Map(validJobs.map(j => [`${j.source_id}:${j.source}`, j])).values()]
      for (let i = 0; i < dedupedJobs.length; i += BATCH_SIZE) {
        const batch = dedupedJobs.slice(i, i + BATCH_SIZE).map(job => ({
          source_id: job.source_id, source: job.source, title: job.title,
          company: job.company, location: job.location, url: job.url,
          description: job.description, required_skills: job.required_skills,
          min_experience: job.min_experience, work_mode: job.work_mode,
          company_tier: job.company_tier || 'other', tier_label: job.tier_label || 'Elite',
          salary_min: job.salary_min || 0, salary_max: job.salary_max || 0,
          salary_currency: job.salary_currency || 'LPA', last_verified_at: new Date().toISOString(),
        }))
        const { error } = await supabase.from('jobs').upsert(batch, { onConflict: 'source_id,source' })
        if (!error) synced += batch.length
        else console.error('Batch upsert error:', error.message)
      }
      console.log(`Synced ${synced}/${dedupedJobs.length} jobs from all sources`)
    })
    .catch(err => console.error('Initial sync failed:', err.message))

  // Keep Supabase free-tier alive
  setInterval(async () => {
    try { await fetch(`http://localhost:${PORT}/api/health`) } catch {}
  }, 5 * 24 * 60 * 60 * 1000)

  // Clean up expired rate limits in the database every hour
  setInterval(async () => {
    try {
      const { error } = await supabase
        .from('rate_limits')
        .delete()
        .lt('start_time', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      if (error) console.error('Expired rate limits cleanup error:', error.message)
    } catch (err) {
      console.error('Expired rate limits cleanup exception:', err)
    }
  }, 3600000)
})
