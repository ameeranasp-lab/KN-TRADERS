import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type ExistingRateTable = Database['public']['Tables']['live_scrap_rates'];
export type RatePublicationRow = {
 id:string;rate_id:string;material:string;grade:string;unit:string;rate:number;
 recorded_at:string;valid_until:string|null;
};
/** Stage-two migration contract; remove this extension after regenerating Database. */
type RatesDatabase = Omit<Database,'public'> & {
 public:Omit<Database['public'],'Tables'> & {
  Tables:Omit<Database['public']['Tables'],'live_scrap_rates'> & {
   live_scrap_rates:{
    Row:ExistingRateTable['Row'] & {grade:string;valid_until:string|null};
    Insert:ExistingRateTable['Insert'] & {grade?:string;valid_until?:string|null};
    Update:ExistingRateTable['Update'] & {grade?:string;valid_until?:string|null};
    Relationships:ExistingRateTable['Relationships'];
   };
   rate_publications:{
    Row:RatePublicationRow;
    Insert:Omit<RatePublicationRow,'id'> & {id?:string};
    Update:Partial<RatePublicationRow>;
    Relationships:[];
   };
  };
 };
};
export const publicRatesClient = supabase as unknown as SupabaseClient<RatesDatabase>;
