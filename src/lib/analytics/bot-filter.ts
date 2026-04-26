const BOT_RE =
  /bot|crawler|spider|scraper|preview|fetch|curl|wget|node-fetch|axios|googlebot|bingbot|yandex|baidu|duckduck|facebookexternalhit|pingdom|monitor|lighthouse|headlesschrome/i;

export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_RE.test(userAgent);
}
