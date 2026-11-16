/** Deployment switches select a known schema; query failures never select another source. */
export const legacyRateColumns='id,category,material,rate,unit,description,trend,updated_at';
export const gradeRateColumns='id,category,material,grade,rate,unit,description,trend,updated_at,valid_until';
export const gradePublicationsEnabled=(value:unknown)=>value==='true';
