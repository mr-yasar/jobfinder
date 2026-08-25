// ============================================================
// DEMO LOGIN SERVICE — FOR DEVELOPMENT TESTING ONLY
//
// Demo login (MR.TRUSTK) is for development testing only.
// Set ENABLE_DEMO_LOGIN=false before any real deployment,
// and remove this feature entirely once all modules are
// complete and real user testing begins.
//
// This entire file should be deleted when cleaning up.
// ============================================================

import { supabase } from '../lib/supabase.js'

const DEMO_EMAIL = 'demo@jobfit.local'
const DEMO_PASSWORD = 'Demo123456!'
const DEMO_DISPLAY_NAME = 'MR.TRUSTK'

const DEMO_PROFILE = {
  target_role: 'Full Stack Developer',
  experience_level: 'Entry Level (0-2 years)',
  skills: ['React', 'JavaScript', 'Node.js', 'Python', 'SQL', 'Git', 'HTML', 'CSS', 'TypeScript', 'REST APIs'],
  location: 'Chennai',
  work_mode: 'Hybrid',
}

const DEMO_APPLICATIONS = [
  {
    job_id: 'demo-google-1',
    job_title: 'Software Engineer — Fresher',
    company: 'Google',
    location: 'Bangalore',
    url: 'https://careers.google.com',
    status: 'interview',
    notes: 'Phone screen scheduled for next week',
    salary_min: 12,
    salary_max: 18,
    salary_currency: 'LPA',
    required_skills: ['Python', 'Java', 'SQL', 'Data Structures'],
  },
  {
    job_id: 'demo-microsoft-1',
    job_title: 'Frontend Engineer — Intern',
    company: 'Microsoft',
    location: 'Hyderabad',
    url: 'https://careers.microsoft.com',
    status: 'applied',
    notes: 'Applied through campus portal',
    salary_min: 8,
    salary_max: 12,
    salary_currency: 'LPA',
    required_skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
  },
  {
    job_id: 'demo-flipkart-1',
    job_title: 'Full Stack Developer — Trainee',
    company: 'Flipkart',
    location: 'Bangalore',
    url: 'https://careers.flipkart.com',
    status: 'saved',
    notes: '',
    salary_min: 6,
    salary_max: 10,
    salary_currency: 'LPA',
    required_skills: ['React', 'Node.js', 'Java', 'SQL'],
  },
  {
    job_id: 'demo-amazon-1',
    job_title: 'Software Development Engineer — Fresher',
    company: 'Amazon',
    location: 'Chennai',
    url: 'https://amazon.jobs',
    status: 'assessment',
    notes: 'Online assessment completed',
    salary_min: 10,
    salary_max: 16,
    salary_currency: 'LPA',
    required_skills: ['Java', 'Python', 'Data Structures', 'AWS'],
  },
  {
    job_id: 'demo-swiggy-1',
    job_title: 'Backend Engineer — Junior',
    company: 'Swiggy',
    location: 'Bangalore',
    url: 'https://careers.swiggy.com',
    status: 'rejected',
    notes: 'Did not pass coding round',
    salary_min: 6,
    salary_max: 10,
    salary_currency: 'LPA',
    required_skills: ['Python', 'Django', 'SQL', 'Redis'],
  },
]

/**
 * Ensures the demo user exists in Supabase Auth, signs in,
 * and seeds profile + applications if first time.
 *
 * Uses the admin API to create/confirm the user directly,
 * bypassing email confirmation regardless of Supabase settings.
 *
 * Returns { session } on success.
 */
export async function handleDemoLogin() {
  const SUPABASE_URL = process.env.SUPABASE_URL
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY

  // 1. Try to sign in with existing demo credentials
  let { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  })

  // 2. If sign-in fails, create the user via admin API (bypasses email confirmation)
  if (signInError) {
    const listRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
      },
    })
    const existingUsers = listRes.ok ? await listRes.json() : { users: [] }
    const existingUser = existingUsers.users?.find(u => u.email === DEMO_EMAIL)

    let userId

    if (existingUser) {
      userId = existingUser.id
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'apikey': SERVICE_KEY,
          'Authorization': `Bearer ${SERVICE_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email_confirm: true }),
      })
    } else {
      const createRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        headers: {
          'apikey': SERVICE_KEY,
          'Authorization': `Bearer ${SERVICE_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
          email_confirm: true,
          user_metadata: { display_name: DEMO_DISPLAY_NAME },
        }),
      })
      const created = await createRes.json()
      if (!createRes.ok) throw new Error(`Demo user creation failed: ${created.msg || JSON.stringify(created)}`)
      userId = created.id
    }

    const { data: retrySignIn, error: retryError } = await supabase.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    })
    if (retryError) throw new Error(`Demo sign-in failed: ${retryError.message}`)
    signInData = retrySignIn
  }

  const userId = signInData.user.id

  // 3. Seed profile if not already present
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (!existingProfile) {
    const { error: profileError } = await supabase.from('profiles').insert({
      user_id: userId,
      ...DEMO_PROFILE,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    if (profileError) console.error('Demo profile seed error:', profileError.message)

    for (const app of DEMO_APPLICATIONS) {
      const { error: appError } = await supabase.from('applications').insert({
        user_id: userId,
        ...app,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      if (appError) console.error('Demo application seed error:', appError.message)
    }
  }

  return { session: signInData.session, display_name: DEMO_DISPLAY_NAME }
}
