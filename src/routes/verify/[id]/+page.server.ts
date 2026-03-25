import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/supabase';

export const load: PageServerLoad = async ({ params }) => {
 const id = Number(params.id);

 if (!Number.isFinite(id)) {
  throw error(400, 'Invalid id');
 }

 const { data: restaurant, error: restaurantError } = await supabaseAdmin
  .from('restaurants')
  .select('*')
  .eq('id', id)
  .single();

 if (restaurantError || !restaurant) {
  throw error(404, 'Restaurant not found');
 }

 const { data: nextUnknown } = await supabaseAdmin
  .from('restaurants')
  .select('id')
  .eq('worker_menu_status', 'unknown')
  .gt('id', id)
  .order('id', { ascending: true })
  .limit(1)
  .maybeSingle();

 const { data: prevLogs } = await supabaseAdmin
  .from('verification_logs')
  .select('*')
  .eq('restaurant_id', id)
  .order('created_at', { ascending: false });

 return {
  restaurant,
  nextId: nextUnknown?.id ?? null,
  prevLogs: prevLogs ?? []
 };
};
export const actions: Actions = {
 save: async ({ params, request }) => {
  const id = Number(params.id);

  if (!Number.isFinite(id)) {
   return fail(400, { error: 'Invalid id' });
  }

  const form = await request.formData();

  const decision = String(form.get('decision') ?? '');
  const reviewer = String(form.get('reviewer') ?? 'internal');
  const priceFromRaw = String(form.get('price_from') ?? '');
  const priceToRaw = String(form.get('price_to') ?? '');
  const notes = String(form.get('notes') ?? '').trim() || null;
  
  // FIXED: Now it just grabs the exact text you typed (e.g., "Monday to Friday")
  const weekday_only = String(form.get('weekday_only') ?? '').trim() || null;

  const allowed = ['yes', 'likely', 'no', 'wrong_place'];
  if (!allowed.includes(decision)) {
   return fail(400, { error: 'Invalid decision' });
  }

  const price_from = priceFromRaw ? Number(priceFromRaw) : null;
  const price_to = priceToRaw ? Number(priceToRaw) : null;

  const nowIso = new Date().toISOString();

  // 1. Update the restaurant
  const { error: updateError } = await supabaseAdmin
   .from('restaurants')
   .update({
    worker_menu_status: decision,
    price_from,
    price_to,
    weekday_only,
    notes,
    last_checked_at: nowIso
   })
   .eq('id', id);

  if (updateError) {
   return fail(500, { error: updateError.message });
  }

  // 2. Save the log
  const { error: logError } = await supabaseAdmin
   .from('verification_logs')
   .insert({
    restaurant_id: id,
    decision,
    reviewer,
    price_from,
    price_to,
    weekday_only,
    notes
   });

  if (logError) {
   return fail(500, { error: logError.message });
  }

  // 3. Auto-skip to the next unknown restaurant!
  const { data: nextUnknown } = await supabaseAdmin
   .from('restaurants')
   .select('id')
   .eq('worker_menu_status', 'unknown')
   .gt('id', id)
   .order('id', { ascending: true })
   .limit(1)
   .maybeSingle();

  if (nextUnknown?.id) {
   throw redirect(303, `/verify/${nextUnknown.id}`);
  }

  throw redirect(303, '/queue');
 }
};