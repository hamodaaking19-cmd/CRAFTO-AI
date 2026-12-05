import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://aepfepislcfdpbyenywz.supabase.co'
const supabaseAnonKey = 'sb_publishable_LxhRJpfaUITMPipybyweAw_sa3u22yb'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function checkDatabase() {
  console.log('--- CHECKING TEMPLATES ---')
  const { data: templates, error: tplError } = await supabase.from('templates').select('*')
  if (tplError) {
    console.error('Error fetching templates:', tplError)
  } else {
    console.log(`Found ${templates.length} templates:`)
    console.log(templates.map(t => ({ id: t.id, title: t.title, is_active: t.is_active })))
  }

  console.log('\n--- CHECKING USERS ---')
  const { data: users, error: userError } = await supabase.from('users').select('*')
  if (userError) {
    console.error('Error fetching users:', userError)
  } else {
    console.log(`Found ${users.length} users:`)
    console.log(users)
  }
}

checkDatabase()
