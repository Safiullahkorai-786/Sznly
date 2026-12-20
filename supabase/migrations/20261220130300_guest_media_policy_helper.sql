-- Storage policy expressions need to inspect invitation ownership/publication without
-- granting guests SELECT on the private invitation_media table.
create or replace function private.can_read_published_invitation_media(p_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.invitation_media m
    join public.invitations i on i.id = m.invitation_id
    where m.storage_path = p_path
      and i.status = 'published'
      and i.published_at is not null
      and i.expires_at > pg_catalog.statement_timestamp()
  );
$$;

revoke all on function private.can_read_published_invitation_media(text) from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.can_read_published_invitation_media(text) to anon, authenticated;

drop policy if exists "invitation_media_objects_guest_published_select" on storage.objects;
create policy "invitation_media_objects_guest_published_select"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'invitation-media'
    and private.can_read_published_invitation_media(name)
  );

comment on function private.can_read_published_invitation_media(text) is
  'Checks guest media eligibility with definer privileges; never returns media metadata.';
