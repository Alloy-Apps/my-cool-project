import * as cheerio from 'cheerio';

// 1. Define your magic keywords and how many points they are worth
const KEYWORDS = [
  { word: 'pranzo di lavoro', points: 40 },
  { word: 'menu fisso', points: 30 },
  { word: 'pausa pranzo', points: 30 },
  { word: 'business lunch', points: 30 },
  { word: 'lavoratori', points: 20 },
  { word: '12 euro', points: 10 },
  { word: '15 euro', points: 10 }
];

// NOTICE: We added 'restaurantName' to the function parameters
export async function scanWebsite(url: string, restaurantName: string) {
  try {
    // 2. Fetch with a 10-second timeout so it never hangs forever
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      return { score: 0, evidence: `WARNING: Link returned error ${response.status}. It might be dead or blocking bots.` };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 3. Identity Verification: Check if the restaurant name is on the page
    // We lowercase everything to make matching easier
    const cleanName = restaurantName.toLowerCase().trim();
    const pageTitle = $('title').text().toLowerCase();
    
    // Strip out the junk (scripts, styles) so we only search visible text
    $('script, style, noscript').remove();
    const pageText = $('body').text().toLowerCase();

    // Does the title or the body contain the name?
    const isNameFound = pageTitle.includes(cleanName) || pageText.includes(cleanName);
    
    if (!isNameFound) {
       return { 
         score: 0, 
         evidence: `IDENTITY MISMATCH: The website is alive, but the name "${restaurantName}" was not found anywhere on the page. Check if the domain was sold or is incorrect.` 
       };
    }

    // 4. Keyword Scanning (Only runs if the name was found!)
    let totalScore = 0;
    const foundWords: string[] = [];

    for (const { word, points } of KEYWORDS) {
      if (pageText.includes(word)) {
        totalScore += points;
        foundWords.push(word);
      }
    }

    // Cap the max score at 100
    const finalScore = Math.min(totalScore, 100);
    const evidence = foundWords.length > 0 
      ? `Verified Identity & Auto-Scraped: Found keywords -> ${foundWords.join(', ')}` 
      : `Verified Identity. Auto-Scraped: No keywords found.`;

    return { score: finalScore, evidence };

  } catch (error) {
    // We still log the error to your terminal so you can see what went wrong behind the scenes
    console.error("Scraper failed:", error);
    return { score: 0, evidence: 'WARNING: Link timed out (took longer than 10s) or domain is invalid.' };
  }
}
// Add this to the bottom of src/lib/server/scraper.ts

export async function isGenuineLink(url: string | null): Promise<boolean> {
  if (!url) return true; // If they didn't provide a link at all, we let it pass (or you can change this to false if a link is strictly required!)

  try {
    // 1. Basic format check
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) return false;

    // 2. The Ping Test (with a 4-second strict timeout so your app doesn't freeze)
    const response = await fetch(url, {
      method: 'HEAD', // Just checking the headers, not downloading the whole page
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      signal: AbortSignal.timeout(4000) 
    });

    // If they block HEAD requests, they usually return 405 or 403. Let's do a fast GET as a fallback.
    if (response.status === 405 || response.status === 403) {
      const getFallback = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(4000) });
      return getFallback.ok;
    }

    // 3xx are redirects (valid), 2xx are success (valid). Anything 400+ is a dead link.
    return response.ok || response.status < 400;

  } catch (error) {
    // If it times out or the domain doesn't exist, it falls here
    console.error(`Dead link detected: ${url}`, error);
    return false;
  }
}