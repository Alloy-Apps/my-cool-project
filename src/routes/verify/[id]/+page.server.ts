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
  const weekdayOnlyRaw = String(form.get('weekday_only') ?? '');
  const notes = String(form.get('notes') ?? '');

  const allowed = ['yes', 'likely', 'no', 'wrong_place'];
  if (!allowed.includes(decision)) {
   return fail(400, { error: 'Invalid decision' });
  }

  const price_from = priceFromRaw ? Number(priceFromRaw) : null;
  const price_to = priceToRaw ? Number(priceToRaw) : null;
  const weekday_only =
   weekdayOnlyRaw === 'true' ? true : weekdayOnlyRaw === 'false' ? false : null;

  const nowIso = new Date().toISOString();

  const { error: updateError } = await supabaseAdmin
   .from('restaurants')
   .update({
    worker_menu_status: decision,
    price_from,
    price_to,
    weekday_only,
    notes: notes || null,
    last_checked_at: nowIso
   })
   .eq('id', id);

  if (updateError) {
   return fail(500, { error: updateError.message });
  }

  const { error: logError } = await supabaseAdmin
   .from('verification_logs')
   .insert({
    restaurant_id: id,
    decision,
    reviewer,
    price_from,
    price_to,
    weekday_only,
    notes: notes || null
   });

  if (logError) {
   return fail(500, { error: logError.message });
  }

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
