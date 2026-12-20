-- Keep the public invitation projection allow-listed while exposing the host's
-- intentionally public welcome message to the shared guest experience.
create or replace view public.published_invitation_pages
with (security_barrier = true, security_invoker = false)
as
select
  i.slug,
  i.title,
  i.theme,
  i.published_at,
  i.expires_at,
  o.title as occasion_title,
  o.occasion_type,
  jsonb_strip_nulls(jsonb_build_object(
    'partner_name', case
      when jsonb_typeof(i.validated_content -> 'partner_name') = 'string'
      then to_jsonb(left(i.validated_content ->> 'partner_name', 120))
      else null
    end,
    'welcome_message', case
      when jsonb_typeof(i.validated_content -> 'welcome_message') = 'string'
      then to_jsonb(left(i.validated_content ->> 'welcome_message', 1000))
      else null
    end,
    'dress_code', case
      when jsonb_typeof(i.validated_content -> 'dress_code') = 'string'
      then to_jsonb(left(i.validated_content ->> 'dress_code', 80))
      else null
    end,
    'rsvp_enabled', case
      when i.validated_content ->> 'rsvp_enabled' = 'true' then true
      else false
    end
  )) as content,
  coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id,
      'title', e.title,
      'event_type', e.event_type,
      'starts_at', e.starts_at,
      'iana_timezone', e.iana_timezone,
      'venue', e.venue,
      'address', e.address,
      'coordinates', e.coordinates,
      'dress_code', e.dress_code,
      'description', e.description,
      'sort_order', e.sort_order
    ) order by e.sort_order)
    from public.invitation_events e
    where e.invitation_id = i.id
  ), '[]'::jsonb) as events,
  coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', m.id,
      'media_type', m.media_type,
      'storage_path', m.storage_path,
      'mime_type', m.mime_type,
      'alt_text', m.alt_text,
      'sort_order', m.sort_order
    ) order by m.sort_order)
    from public.invitation_media m
    where m.invitation_id = i.id
  ), '[]'::jsonb) as media
from public.invitations i
join public.occasions o on o.id = i.occasion_id and o.owner_id = i.owner_id
where i.status = 'published'
  and i.published_at is not null
  and i.expires_at > statement_timestamp();

comment on view public.published_invitation_pages is
  'Guest-safe allow-listed projection of published, unexpired invitations. Exposes partner_name, welcome_message, dress_code and RSVP toggle only; never add owner IDs, raw JSON, RSVP data, or private media metadata.';

revoke all on public.published_invitation_pages from public, anon, authenticated;
grant select on public.published_invitation_pages to anon, authenticated;
