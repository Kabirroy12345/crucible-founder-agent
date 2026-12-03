import * as cheerio from 'cheerio';
import type { ScrapedSource } from './types.js';

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /\.local$/i,
  /\.internal$/i,
];

const PRICING_REGEX =
  /(\$\s?\d+|€\s?\d+|£\s?\d+|\bfree\s+(plan|tier|trial)\b|\bper\s+month\b|\/mo\b|\bpricing\b|\benterprise\b|\bstarter\b|\bpro\s+plan\b|\bseat\b)/i;

// Frugal 15-minute TTL cache (bounded to 250 entries) so repeated scans avoid redundant network fetches
const FETCH_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_FETCH_CACHE_ENTRIES = 250;
const fetchCache = new Map<string, { expiresAt: number; data: ScrapedSource }>();

export function clearFetchCache(): void {
  fetchCache.clear();
}

function setFetchCache(key: string, data: ScrapedSource): void {
  const now = Date.now();
  if (fetchCache.size >= MAX_FETCH_CACHE_ENTRIES) {
    for (const [k, v] of fetchCache) {
      if (v.expiresAt <= now) fetchCache.delete(k);
    }
    if (fetchCache.size >= MAX_FETCH_CACHE_ENTRIES) {
      const oldestKey = fetchCache.keys().next().value;
      if (oldestKey) fetchCache.delete(oldestKey);
    }
  }
  fetchCache.set(key, { expiresAt: now + FETCH_CACHE_TTL_MS, data });
}

export function normalizeAndValidateUrl(rawUrl: string): { ok: true; url: URL } | { ok: false; reason: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { ok: false, reason: 'Empty URL' };
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { ok: false, reason: `Malformed URL: ${rawUrl}` };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Only http:// and https:// URLs are allowed' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!host.includes('.') || BLOCKED_HOST_PATTERNS.some((rx) => rx.test(host))) {
    return { ok: false, reason: `Blocked private or non-public host: ${host}` };
  }

  return { ok: true, url: parsed };
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function getSpacedText($: cheerio.CheerioAPI, el: Parameters<cheerio.CheerioAPI>[0]): string {
  const clone = $(el).clone();
  clone.find('br').replaceWith(' ');
  clone.find('*').each((_, child) => {
    $(child).prepend(' ').append(' ');
  });
  return cleanText(clone.text())
    .replace(/\s+([.,;:!?)\]}%])/g, '$1')
    .replace(/([(\[{])\s+/g, '$1');
}

export function extractFrugalEvidenceFromHtml(html: string, url: string): Omit<ScrapedSource, 'httpStatus' | 'fetchedAt' | 'status' | 'warning'> {
  const parsedUrl = new URL(url);
  const rawBytes = Buffer.byteLength(html, 'utf8');
  const $ = cheerio.load(html);

  // Strip non-content boilerplate to achieve 90%+ token frugality
  $('script, style, noscript, svg, iframe, template, canvas, form, link, meta[name="viewport"]').remove();

  const title = cleanText($('title').first().text()).slice(0, 140) || parsedUrl.hostname;
  const metaDescription = cleanText(
    $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      ''
  ).slice(0, 260);

  const headings: string[] = [];
  $('h1, h2, h3').each((_, el) => {
    const t = getSpacedText($, el);
    if (t.length >= 6 && t.length <= 160 && !headings.includes(t) && headings.length < 10) {
      headings.push(t);
    }
  });

  const pricingSignals: string[] = [];
  const verbatimSnippets: string[] = [];
  const seen = new Set<string>();

  $('p, li, section, article, blockquote, span').each((_, el) => {
    if (verbatimSnippets.length >= 8 && pricingSignals.length >= 5) return;
    const directText = cleanText($(el).clone().children().remove().end().text());
    const fullText = $(el).is('p, li, blockquote') ? getSpacedText($, el) : directText;
    if (fullText.length < 32 || fullText.length > 260) return;
    const key = fullText.toLowerCase().slice(0, 60);
    if (seen.has(key)) return;
    seen.add(key);

    if (PRICING_REGEX.test(fullText) && pricingSignals.length < 5) {
      pricingSignals.push(fullText);
    } else if (verbatimSnippets.length < 8) {
      verbatimSnippets.push(fullText);
    }
  });

  const compressedPayload = [
    title,
    metaDescription,
    ...headings,
    ...pricingSignals,
    ...verbatimSnippets,
  ]
    .filter(Boolean)
    .join('\n');

  const compressedChars = compressedPayload.length;
  const compressionPct =
    rawBytes > 0 ? Math.max(0, Math.min(99.5, Number((((rawBytes - compressedChars) / rawBytes) * 100).toFixed(1)))) : 0;

  return {
    url: parsedUrl.toString(),
    hostname: parsedUrl.hostname.replace(/^www\./, ''),
    rawBytes,
    compressedChars,
    compressionPct,
    title,
    metaDescription,
    headings,
    pricingSignals,
    verbatimSnippets,
  };
}

export async function fetchCompetitorSource(rawUrl: string): Promise<ScrapedSource> {
  const fetchedAt = new Date().toISOString();
  const check = normalizeAndValidateUrl(rawUrl);
  if (!check.ok) {
    return {
      url: rawUrl,
      hostname: rawUrl,
      status: 'error',
      rawBytes: 0,
      compressedChars: 0,
      compressionPct: 0,
      title: rawUrl,
      metaDescription: '',
      headings: [],
      pricingSignals: [],
      verbatimSnippets: [],
      fetchedAt,
      warning: check.reason,
    };
  }

  const targetUrl = check.url.toString();
  const hostname = check.url.hostname.replace(/^www\./, '');

  const cached = fetchCache.get(targetUrl);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      ...cached.data,
      cacheHit: true,
    };
  }

  let lastWarning = 'Unable to retrieve page content';
  let lastHttpStatus: number | undefined;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(targetUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(7000),
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; CrucibleFounderAgent/1.0; +https://ai-agents-founders-hetic-26.devpost.com)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      lastHttpStatus = response.status;
      if (!response.ok) {
        lastWarning = `Site returned HTTP ${response.status} (bot protection or gated content). Marked for manual verification.`;
        if (response.status === 403 || response.status === 401 || response.status === 404) {
          break;
        }
        continue;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
        lastWarning = `Unsupported content-type (${contentType || 'unknown'}). Marked for manual verification.`;
        break;
      }

      const html = (await response.text()).slice(0, 450_000);
      const extracted = extractFrugalEvidenceFromHtml(html, targetUrl);

      const hasSubstantiveContent =
        extracted.headings.length > 0 ||
        extracted.verbatimSnippets.length > 0 ||
        extracted.metaDescription.length > 25;

      if (!hasSubstantiveContent) {
        return {
          ...extracted,
          httpStatus: response.status,
          status: 'blocked_or_empty',
          fetchedAt,
          warning:
            'Page appears client-side rendered (JS-only) or returned minimal readable HTML. Human verification required at Checkpoint #1.',
        };
      }

      const result: ScrapedSource = {
        ...extracted,
        httpStatus: response.status,
        status: 'live_fetched',
        fetchedAt,
        cacheHit: false,
      };
      setFetchCache(targetUrl, result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      lastWarning = `Fetch attempt ${attempt} failed: ${message}`;
    }
  }

  return {
    url: targetUrl,
    hostname,
    status: 'blocked_or_empty',
    httpStatus: lastHttpStatus,
    rawBytes: 0,
    compressedChars: 0,
    compressionPct: 0,
    title: hostname,
    metaDescription: '',
    headings: [],
    pricingSignals: [],
    verbatimSnippets: [],
    fetchedAt,
    warning: lastWarning,
  };
}
