import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { readTariff, calculateFare } from "./fare.ts";

// Disabled until the owner configures a depot, approved tariff and restricted API key.
Deno.serve(async (req: Request) => {
  const allowedOrigin = Deno.env.get('TRANSPORT_ALLOWED_ORIGIN');
  const headers = { 'Content-Type': 'application/json', 'Vary': 'Origin', 'Access-Control-Allow-Origin': allowedOrigin || 'https://sell-your-scrap.lovable.app', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.headers.get('origin') && req.headers.get('origin') !== headers['Access-Control-Allow-Origin']) return reply({ error: 'Origin not allowed' }, 403);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const pending = () => reply({ status: 'pending', message: 'Transport quote requires team confirmation.' });
  if (Deno.env.get('TRANSPORT_QUOTES_ENABLED') !== 'true') return pending();
  const tariff = readTariff(key => Deno.env.get(key));
  const key = Deno.env.get('GOOGLE_ROUTES_API_KEY');
  const depot = Deno.env.get('TRANSPORT_DEPOT_PLACE_ID');
  if (!tariff || !key || !depot) return pending();
  // A real signed-in user is required, not merely the public anon API key.
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return reply({ error: 'Sign in to calculate a route estimate.' }, 401);
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return reply({ error: 'Sign in to calculate a route estimate.' }, 401);
    const { data: allowed, error: limitError } = await client.rpc('allow_transport_quote');
    if (limitError || allowed !== true) return reply({ error: 'Please wait before requesting another route estimate.' }, 429);
    const body = await req.text();
    if (body.length > 2000) return reply({ error: 'Address is too long.' }, 400);
    const input = JSON.parse(body);
    const valid = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.length <= max;
    if (!valid(input.address, 8, 400) || !valid(input.city, 2, 100) || !valid(input.state, 2, 100) || !/^[1-9]\d{5}$/.test(input.pincode)) return reply({ error: 'Enter a complete Indian address, city, state and six-digit pincode.' }, 400);
    const destination = [input.address, input.city, input.state, input.pincode, 'India'].join(', ');
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'routes.distanceMeters' },
      body: JSON.stringify({ origin: { placeId: depot }, destination: { address: destination }, travelMode: 'DRIVE', routingPreference: 'TRAFFIC_UNAWARE', computeAlternativeRoutes: false, units: 'METRIC', regionCode: 'IN' }),
    });
    if (!response.ok) return pending();
    const result = await response.json();
    const meters = result.routes?.[0]?.distanceMeters;
    if (typeof meters !== 'number' || !Number.isFinite(meters) || meters <= 0) return pending();
    return reply({ status: 'estimate', distanceKm: Math.round(meters / 100) / 10, fee: calculateFare(meters, tariff), currency: 'INR', message: 'Indicative transport only. Vehicle suitability, tolls, loading and final charges require team confirmation.' });
  } catch { return pending(); }
});
