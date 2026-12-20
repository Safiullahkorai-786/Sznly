begin;

create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email, raw_user_meta_data)
values
  ('10000000-0000-4000-8000-000000000001', 'owner@sznly.test', '{"full_name":"Owner"}'::jsonb),
  ('20000000-0000-4000-8000-000000000002', 'other@sznly.test', '{"full_name":"Other"}'::jsonb);

select is(
  (select count(*) from public.profiles where id = '10000000-0000-4000-8000-000000000001'),
  1::bigint,
  'auth user creation provisions exactly one profile'
);

set local role authenticated;
set local request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';

insert into public.occasions (id, owner_id, title, occasion_type, slug)
values (
  '30000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000001',
  'Owner Wedding',
  'wedding',
  'owner-wedding'
);

insert into public.invitations (
  id, owner_id, occasion_id, theme, title, slug, validated_content, status
) values (
  '40000000-0000-4000-8000-000000000004',
  '10000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000003',
  'rosewater-romance',
  'Owner Wedding Invitation',
  'owner-wedding-invite',
  '{"partner_name":"Alex","rsvp_enabled":true,"private_notes":"DO NOT EXPOSE"}'::jsonb,
  'published'
);

insert into public.invitation_events (
  id, invitation_id, title, starts_at, iana_timezone, sort_order
) values (
  '50000000-0000-4000-8000-000000000005',
  '40000000-0000-4000-8000-000000000004',
  'Nikah',
  '2027-02-01T12:00:00Z',
  'Asia/Karachi',
  0
);

select is(
  (select count(*) from public.invitations),
  1::bigint,
  'owner can read their own invitation'
);

select is(
  (select count(*) from public.invitation_events),
  1::bigint,
  'owner can read events belonging to their invitation'
);

select ok(
  (select published_at is not null and expires_at = published_at + interval '30 days'
   from public.invitations where id = '40000000-0000-4000-8000-000000000004'),
  'first publication starts the 30-day free period'
);

update public.invitations
set title = 'Edited Owner Wedding'
where id = '40000000-0000-4000-8000-000000000004';

select ok(
  (select expires_at = published_at + interval '30 days'
   from public.invitations where id = '40000000-0000-4000-8000-000000000004'),
  'editing a published invitation does not reset its expiry'
);

select set_config(
  'test.original_published_at',
  (select published_at::text from public.invitations
   where id = '40000000-0000-4000-8000-000000000004'),
  true
);

update public.invitations set status = 'archived'
where id = '40000000-0000-4000-8000-000000000004';
update public.invitations set status = 'published'
where id = '40000000-0000-4000-8000-000000000004';

select is(
  (select published_at::text from public.invitations
   where id = '40000000-0000-4000-8000-000000000004'),
  current_setting('test.original_published_at'),
  'archiving and re-publishing preserves the first publication timestamp'
);

insert into public.invitations (
  id, owner_id, occasion_id, theme, title, slug, status, published_at, expires_at
) values (
  '60000000-0000-4000-8000-000000000006',
  '10000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000003',
  'minimal-editorial',
  'Draft with forged publication dates',
  'forged-draft-clock',
  'draft',
  '2000-01-01T00:00:00Z',
  '2099-01-01T00:00:00Z'
);

select ok(
  (select published_at is null and expires_at is null
   from public.invitations where id = '60000000-0000-4000-8000-000000000006'),
  'draft creation cannot pre-seed publication timestamps'
);

set local request.jwt.claim.sub = '20000000-0000-4000-8000-000000000002';

select is(
  (select count(*) from public.invitations),
  0::bigint,
  'another user cannot read the owner invitation'
);

select is(
  (select count(*) from public.invitation_events),
  0::bigint,
  'another user cannot read the owner invitation events'
);

update public.invitations
set title = 'Unauthorized edit'
where id = '40000000-0000-4000-8000-000000000004';

reset role;

select is(
  (select title from public.invitations
   where id = '40000000-0000-4000-8000-000000000004'),
  'Edited Owner Wedding',
  'another user cannot update the owner invitation'
);

set local role anon;
set local request.jwt.claim.sub = '';

select is(
  (select count(*) from public.published_invitation_pages),
  1::bigint,
  'anonymous guests can read published invitation projection'
);

select ok(
  not ((select content from public.published_invitation_pages
        where slug = 'owner-wedding-invite') ? 'private_notes'),
  'guest projection excludes unapproved private JSON fields'
);

select ok(
  not (select has_table_privilege('anon', 'public.invitations', 'SELECT')),
  'anonymous users have no direct SELECT grant on invitations'
);

select ok(
  not (select has_table_privilege('anon', 'public.invitation_events', 'SELECT')),
  'anonymous users have no direct SELECT grant on invitation events'
);

select ok(
  not (select has_table_privilege('anon', 'public.invitation_media', 'SELECT')),
  'anonymous users have no direct SELECT grant on invitation media'
);

select ok(
  not (select has_table_privilege('anon', 'public.rsvp_responses', 'SELECT')),
  'anonymous users cannot read RSVP responses'
);

select ok(
  not (select has_table_privilege('anon', 'public.rsvp_responses', 'INSERT')),
  'anonymous RSVP writes remain server-mediated'
);

select ok(
  not (select has_table_privilege('authenticated', 'public.referral_codes', 'INSERT')),
  'clients cannot mint referral codes or self-award rewards'
);

select * from finish();
rollback;
