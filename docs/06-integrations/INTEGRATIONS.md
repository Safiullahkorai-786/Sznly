# Integrations and Provider Rules

## Initial choices
Supabase (Postgres/Auth/Storage); Leaflet; an OpenStreetMap-compatible tile/geocoding provider whose terms allow production use; external Google Maps directions link; local .ics generation; WhatsApp/native share; local QR generation; Vercel initially.

## Maps
Leaflet renders maps but does not supply map tiles or geocoding. Public OSM tile servers are not unlimited production infrastructure. Respect attribution, caching, rate limits and provider terms. Do not use public Nominatim for autocomplete. Support manual address entry and map pin; store coordinates/time zone where available; provide fallback when maps fail. Google Maps URL can hand off navigation without embedding a paid Google Maps API.

## Storage
Validate ownership, MIME type, file size and allowed formats. Set quotas. Private uploads are not public by default. Optimize images; audio/video bandwidth is cost-sensitive.

## Email
MVP sharing can use copy link, native share, WhatsApp and mailto. Automated sending is future work. Never claim mailto means email was sent.

## Calendar
Generate valid .ics locally with title, location, UTC times/time zone and description. Test imports.

## Payments
Deferred until provider eligibility, settlement, fees, refunds and compliance verified for business jurisdiction. Never store card data or simulate payment. Grant entitlements only after verified provider events or approved admin action.
