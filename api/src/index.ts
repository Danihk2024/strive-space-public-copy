import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { ApiError } from './errors'
import { validate } from './zod-validator'
import { z } from 'zod'




type Env = { SUPABASE_URL: string; SUPABASE_ANON_KEY: string; SUPABASE_SERVICE_ROLE_KEY: string }
type Vars = { userId: string; supabase: SupabaseClient }

const app = new Hono<{ Bindings: Env; Variables: Vars }>()
app.use('/api/*', cors({
  origin: ['http://localhost:8083', 'https://strivespace.netlify.app'],
  allowHeaders: ['Authorization', 'Content-Type'],
}))
app.post('/api/v1/ping', validate('json', z.object({ name: z.string().min(1) })), (c) => {
  const { name } = c.req.valid('json');
  return c.json({ hello: name });
});

app.get('/api/health', (c) => c.json({ ok: true }))

// Everything under /api/v1 requires a logged-in Supabase user
app.use('/api/v1/*', async (c, next) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return c.json({ error: 'Unauthorized' }, 401)

  // Client acts as the user, so your RLS policies still apply
  const supabase = createClient(c.env.SUPABASE_URL, c.env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) throw new ApiError(401, 'unauthorized', 'Unauthorized')

  c.set('userId', data.user.id)
  c.set('supabase', supabase)
  await next()
})

app.get('/api/v1/me', async (c) => {
  const { data, error } = await c.var.supabase
    .from('user_profiles')
    .select('first_name, subscription')
    .eq('id', c.var.userId)
    .single()
  if (error) throw new ApiError(404, 'not found', ' Profile not found')
  return c.json(data)
})

// in your app setup
app.onError((err, c) => {
  if (err instanceof ApiError) {
    return c.json({ error: { code: err.code, message: err.message } }, err.status);
  }
  console.error(err); // real error stays server-side (visible in Workers Logs)
  return c.json({ error: { code: 'internal', message: 'Something went wrong' } }, 500);
});

app.notFound(c => c.json({ error: { code: 'not_found', message: 'Not found' } }, 404));
export default app;