import test from 'node:test'
import assert from 'node:assert'
import { app } from '../app.js'

test('Backend Integration Tests', async (t) => {
  let server
  let baseUrl

  t.before(() => {
    return new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address()
        baseUrl = `http://127.0.0.1:${address.port}`
        resolve()
      })
    })
  })

  t.after(() => {
    return new Promise((resolve) => {
      server.close(resolve)
    })
  })

  await t.test('GET /api/health should return ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`)
    assert.strictEqual(res.status, 200)
    const data = await res.json()
    assert.strictEqual(data.status, 'ok')
    assert.ok(data.timestamp)
  })

  await t.test('GET /api/jobs without token should fail with 401', async () => {
    const res = await fetch(`${baseUrl}/api/jobs`)
    assert.strictEqual(res.status, 401)
    const data = await res.json()
    assert.strictEqual(data.error, 'Authentication required. Please sign in.')
  })

  await t.test('POST /api/jobs/sync without token should fail with 401', async () => {
    const res = await fetch(`${baseUrl}/api/jobs/sync`, { method: 'POST' })
    assert.strictEqual(res.status, 401)
  })

  await t.test('POST /api/career-assistant without token should fail with 401', async () => {
    const res = await fetch(`${baseUrl}/api/career-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'How do I optimize my resume?' })
    })
    assert.strictEqual(res.status, 401)
  })

  await t.test('POST /api/ats/score without token should fail with 401', async () => {
    const res = await fetch(`${baseUrl}/api/ats/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume_text: 'a', jd_text: 'b' })
    })
    assert.strictEqual(res.status, 401)
  })

  await t.test('POST /api/resume/parse without token should fail with 401', async () => {
    const res = await fetch(`${baseUrl}/api/resume/parse`, {
      method: 'POST'
    })
    assert.strictEqual(res.status, 401)
  })
})
