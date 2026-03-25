import type { PageServerLoad } from './$types';
import { supabaseAdmin } from '$lib/server/supabase';

export const load: PageServerLoad = async ({ url }) => {
 const status = url.searchParams.get('status') ?? 'unknown';
 const city = url.searchParams.get('city') ?? '';
 const q = url.searchParams.get('q') ?? '';

 let query = supabaseAdmin
  .from('restaurants')
  .select('*', { count: 'exact' })
  .order('id', { ascending: true })
  .limit(200);

 if (status && status !== 'all') {
  query = query.eq('worker_menu_status', status);
 }

 if (city) {
  query = query.ilike('city', `%${city}%`);
 }

 if (q) {
  query = query.or(
   `name.ilike.%${q}%,address.ilike.%${q}%,evidence_text.ilike.%${q}%`
  );
 }

 const { data, error, count } = await query;

 if (error) {
  return {
   restaurants: [],
   total: 0,
   filters: { status, city, q },
   error: error.message
  };
 }

 return {
  restaurants: data ?? [],
  total: count ?? 0,
  filters: { status, city, q },
  error: null
 };
};
