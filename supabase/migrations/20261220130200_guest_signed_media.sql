-- Allow short-lived signed URLs only for media explicitly attached to active published invitations.
create policy "invitation_media_objects_guest_published_select"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'invitation-media'
    and exists (
      select 1 from public.invitation_media m
      join public.invitations i on i.id = m.invitation_id
      where m.storage_path = name
        and i.status = 'published'
        and i.published_at is not null
        and i.expires_at > statement_timestamp()
    )
  );
comment on policy "invitation_media_objects_guest_published_select" on storage.objects is
  'Permits signed URL creation only for media attached to active published invitations; bucket remains private.';
