-- Public guest RSVP submission through a narrow, validated database function.
-- Guests receive no direct INSERT privileges on rsvp_responses.

create or replace function public.submit_invitation_rsvp(
  p_slug text,
  p_guest_name text,
  p_attendance boolean,
  p_guest_count integer default 1,
  p_message text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation_id uuid;
  v_response_id uuid;
  v_guest_name text := pg_catalog.btrim(coalesce(p_guest_name, ''));
  v_message text := nullif(pg_catalog.btrim(coalesce(p_message, '')), '');
begin
  if p_slug is null or pg_catalog.char_length(p_slug) not between 1 and 80
    or v_guest_name = '' or pg_catalog.char_length(v_guest_name) > 120
    or p_attendance is null
    or p_guest_count is null or p_guest_count not between 1 and 20
    or pg_catalog.char_length(coalesce(v_message, '')) > 1000 then
    raise exception 'invalid RSVP details' using errcode = '22023';
  end if;

  select i.id into v_invitation_id
  from public.invitations i
  where i.slug = p_slug
    and i.status = 'published'
    and i.published_at is not null
    and i.expires_at > pg_catalog.statement_timestamp()
    and coalesce(i.validated_content ->> 'rsvp_enabled', 'false') = 'true';

  if v_invitation_id is null then
    raise exception 'invitation is not accepting responses' using errcode = 'P0002';
  end if;

  -- Serialize submissions per invitation so concurrent requests cannot bypass the cap.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_invitation_id::text, 0));

  if (select pg_catalog.count(*) from public.rsvp_responses r
      where r.invitation_id = v_invitation_id
        and r.submitted_at > pg_catalog.now() - interval '10 minutes') >= 100 then
    raise exception 'RSVP rate limit reached' using errcode = 'P0001';
  end if;

  insert into public.rsvp_responses (invitation_id, guest_name, attendance, guest_count, message)
  values (v_invitation_id, v_guest_name, p_attendance, p_guest_count, v_message)
  returning id into v_response_id;

  return v_response_id;
end;
$$;

revoke all on function public.submit_invitation_rsvp(text, text, boolean, integer, text) from public, authenticated;
grant execute on function public.submit_invitation_rsvp(text, text, boolean, integer, text) to anon;

comment on function public.submit_invitation_rsvp(text, text, boolean, integer, text) is
  'Validated guest RSVP entry point. Enforces published/active invitation state and a per-invitation rolling submission cap.';
