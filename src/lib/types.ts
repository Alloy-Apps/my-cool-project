export type WorkerMenuStatus = 'unknown' | 'yes' | 'likely' | 'no' | 'wrong_place';

export interface Restaurant {
 id: number;
 name: string;
 city: string | null;
 province: string | null;
 address: string | null;
 website_url: string | null;
 source_url: string | null;
 evidence_text: string | null;
 confidence_score: number;
 worker_menu_status: WorkerMenuStatus;
 price_from: number | null;
 price_to: number | null;
 // Here is the updated rule! It now accepts text.
 weekday_only: string | null;
 notes: string | null;
 last_checked_at: string | null;
 created_at: string;
 updated_at: string;
}

export interface VerificationLog {
 id: number;
 restaurant_id: number;
 decision: Exclude<WorkerMenuStatus, 'unknown'>;
 reviewer: string | null;
 price_from: number | null;
 price_to: number | null;
 // Updated here as well!
 weekday_only: string | null;
 notes: string | null;
 created_at: string;
}