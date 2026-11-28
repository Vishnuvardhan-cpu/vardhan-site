
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dlfepgzypqevhpddxooc.supabase.co'

const supabasePublishableKey = 'sb_publishable_CGf1QnYb7fNeTkPgg0FDUQ_P1S9YXUu'

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
)
