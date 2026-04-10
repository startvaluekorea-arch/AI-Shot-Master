import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hvnmgyaxpwyuhayuumfj.supabase.co';
const supabaseAnonKey = 'sb_publishable_nhmote8GTY0lWYZRmpidMw_cci-yxp7';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
