import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/server/supabase';
// Notice we only import scanWebsite now, we don't need the strict link checker!
import { scanWebsite } from '$lib/server/scraper';

export const load: PageServerLoad = async () => {
 return {};
};

function parseInput(input: string) {
 const lines = input
  .split('\n')
  .map((x) => x.trim())
  .filter(Boolean);

 const rows = [];

 for (const line of lines) {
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
   weekday_only: parts[10]?.trim() || null,
   notes: parts[11]?.trim() || null,
   worker_menu_status: 'unknown'
  });
 }

 return rows.filter((r) => r.name);
}

export const actions: Actions = {
 import: async ({ request }) => {
  const form = await request.formData();
  const raw = String(form.get('raw') ?? '');

  if (!raw.trim()) {
   return fail(400, { error: 'Paste rows first.' });
  }

  const rows = parseInput(raw);

  if (rows.length === 0) {
   return fail(400, { error: 'No valid rows found.' });
  }

  // --- NEW LIGHTNING-FAST CONCURRENT PIPELINE ---
  // We don't delete dead links anymore! We just scan them and flag the errors.
  const scanPromises = rows.map(async (row) => {
    if (row.website_url && row.confidence_score === 0) {
      const result = await scanWebsite(row.website_url, row.name || '');
      
      row.confidence_score = result.score;
      if (!row.evidence_text) {
        row.evidence_text = result.evidence;
      }
    }
    return row;
  });

  const processedRows = await Promise.all(scanPromises);
  // --- END NEW PIPELINE ---

  // Save ALL rows to Supabase. Let the human decide what to do with the warnings!
  const { error } = await supabaseAdmin.from('restaurants').insert(processedRows);

  if (error) {
   return fail(500, { error: error.message });
  }

  throw redirect(303, '/queue');
 }
};