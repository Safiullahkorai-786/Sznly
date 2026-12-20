-- Sznly access control and guest-safe projections.
-- Public users never receive SELECT on private invitation, event, media, or RSVP tables.

alter table public.profiles enable row level security;
alter table public.occasions enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_events enable row level security;
alter table public.invitation_media enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.entitlements enable row level security;

create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "occasions_owner_all"
  on public.occasions for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "invitations_owner_all"
  on public.invitations for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "invitation_events_owner_all"
  on public.invitation_events for all to authenticated
  using (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ));

create policy "invitation_media_owner_all"
  on public.invitation_media for all to authenticated
  using (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ));

create policy "rsvp_responses_owner_read"
  on public.rsvp_responses for select to authenticated
  using (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ));

create policy "rsvp_responses_owner_moderate"
  on public.rsvp_responses for update to authenticated
  using (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.invitations i
    where i.id = invitation_id and i.owner_id = (select auth.uid())
  ));

create policy "referral_codes_select_own"
  on public.referral_codes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "referrals_select_participant"
  on public.referrals for select to authenticated
  using ((select auth.uid()) in (referrer_id, referred_user_id));

create policy "reward_ledger_select_own"
  on public.reward_ledger for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "entitlements_select_own"
  on public.entitlements for select to authenticated
  using ((select auth.uid()) = user_id);

-- Keep the private schema inaccessible through the Data API.
revoke all on schema private from public, anon, authenticated;

-- Supabase now requires explicit grants to expose new public tables through the Data API.
grant usage on schema public to anon, authenticated;

revoke all on public.profiles, public.occasions, public.invitations,
  public.invitation_events, public.invitation_media, public.rsvp_responses,
  public.referral_codes, public.referrals, public.reward_ledger, public.entitlements
  from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, locale) on public.profiles to authenticated;

grant select, insert, update, delete on public.occasions to authenticated;
grant select, insert, update, delete on public.invitations to authenticated;
grant select, insert, update, delete on public.invitation_events to authenticated;
grant select, insert, update, delete on public.invitation_media to authenticated;

grant select on public.rsvp_responses to authenticated;
grant update (moderation_status) on public.rsvp_responses to authenticated;

grant select on public.referral_codes, public.referrals,
  public.reward_ledger, public.entitlements to authenticated;

-- Server-only administrative operations use the service role; never expose its key to browsers.
grant all on public.profiles, public.occasions, public.invitations,
  public.invitation_events, public.invitation_media, public.rsvp_responses,
  public.referral_codes, public.referrals, public.reward_ledger, public.entitlements
  to service_role;
grant usage on schema public to service_role;

-- Only a curated, allow-listed projection is readable without authentication.
-- This view intentionally runs with its owner privileges; it exposes no owner IDs,
-- raw JSON, draft records, RSVP data, referral data, or private media metadata.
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
  'Guest-safe allow-listed view of currently published, unexpired invitations. Do not add private columns.';

revoke all on public.published_invitation_pages from public, anon, authenticated;
grant select on public.published_invitation_pages to anon, authenticated;

-- Private media: uploads and reads are restricted to the authenticated invitation owner.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'invitation-media',
  'invitation-media',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'video/mp4']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "invitation_media_objects_owner_select"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitations i
      where i.id::text = (storage.foldername(name))[1]
        and i.owner_id = (select auth.uid())
    )
  );

create policy "invitation_media_objects_owner_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitations i
      where i.id::text = (storage.foldername(name))[1]
        and i.owner_id = (select auth.uid())
    )
  );

create policy "invitation_media_objects_owner_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitations i
      where i.id::text = (storage.foldername(name))[1]
        and i.owner_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitations i
      where i.id::text = (storage.foldername(name))[1]
        and i.owner_id = (select auth.uid())
    )
  );

create policy "invitation_media_objects_owner_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitations i
      where i.id::text = (storage.foldername(name))[1]
        and i.owner_id = (select auth.uid())
    )
  );
