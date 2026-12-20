// Cloudflare Pages Function (free): tells the browser roughly where the visitor is.
// Cloudflare already knows the city from the visitor's IP address, so no outside service is needed.
interface CfProps {
  city?: string;
  region?: string;
  country?: string;
}

export const onRequestGet = (context: { request: Request }) => {
  const { request } = context;
  const cf = (request as unknown as { cf?: CfProps }).cf ?? {};
  return new Response(
    JSON.stringify({
      ip: request.headers.get('CF-Connecting-IP') ?? '',
      city: cf.city ?? '',
      region: cf.region ?? '',
      country: cf.country ?? '',
    }),
    { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } },
  );
};
