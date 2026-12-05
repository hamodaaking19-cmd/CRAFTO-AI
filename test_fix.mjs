import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://aepfepislcfdpbyenywz.supabase.co'
const supabaseAnonKey = 'sb_publishable_LxhRJpfaUITMPipybyweAw_sa3u22yb'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function verifyFix() {
  console.log('--- TESTING DATABASE ACCESS AFTER FIX ---')
  const { data: templates, error: tplError } = await supabase.from('templates').select('*')
  if (tplError) {
    console.error('Error fetching templates:', tplError)
  } else {
    console.log(`Success! Found ${templates.length} templates.`)
  }
}

verifyFix()
