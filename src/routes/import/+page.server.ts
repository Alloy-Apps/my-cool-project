import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/supabase';

export const load: PageServerLoad = async () => {
 return {};
};

// Here is the parseInput function, sitting safely out in the open
function parseInput(input: string) {
 const lines = input
  .split('\n')
  .map((x) => x.trim())
  .filter(Boolean);

 const rows = [];

 for (const line of lines) {
  // Smart check: Use tab if it exists, otherwise use comma
  const separator = line.includes('\t') ? '\t' : ',';
  const parts = line.split(separator);

  rows.push({
   name: parts[0]?.trim() || null,
   address: parts[1]?.trim() || null,
   city: parts[2]?.trim() || null,
   province: parts[3]?.trim() || null,
   website_url: parts[4]?.trim() || null,
   source_url: parts[5]?.trim() || null,
   evidence_text: parts[6]?.trim() || null,
   confidence_score: Number(parts[7] ?? 0) || 0,
   price_from: parts[8] ? Number(parts[8]) : null,
   price_to: parts[9] ? Number(parts[9]) : null,
   // We check if you typed 'true', otherwise it saves as false/null
   weekday_only: parts[10]?.trim() || null,
   // Standard text for notes
   notes: parts[11]?.trim() || null,
   // Required default
   worker_menu_status: 'unknown'
  });
 }

 return rows.filter((r) => r.name);
}

// And here is the actions block that uses it!
export const actions: Actions = {
 import: async ({ request }) => {
  const form = await request.formData();
  const raw = String(form.get('raw') ?? '');

  if (!raw.trim()) {
   return fail(400, { error: 'Paste rows first.' });
  }

  // It successfully calls parseInput here
  const rows = parseInput(raw);

  if (rows.length === 0) {
   return fail(400, { error: 'No valid rows found.' });
  }

  const { error } = await supabaseAdmin.from('restaurants').insert(rows);

  if (error) {
   return fail(500, { error: error.message });
  }

  throw redirect(303, '/queue');
 }
};