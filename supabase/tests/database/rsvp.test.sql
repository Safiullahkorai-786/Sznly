begin;

select plan(6);

select has_function(
  'public',
  'submit_invitation_rsvp',
  array['text', 'text', 'boolean', 'integer', 'text'],
  'Guest RSVP function exists'
);

select ok(
  has_function_privilege('anon', 'public.submit_invitation_rsvp(text,text,boolean,integer,text)', 'EXECUTE'),
  'Anonymous guests can call the narrow RSVP function'
);

select ok(
  not has_table_privilege('anon', 'public.rsvp_responses', 'INSERT'),
  'Anonymous guests cannot insert directly into RSVP records'
);

select ok(
  not has_function_privilege('authenticated', 'public.submit_invitation_rsvp(text,text,boolean,integer,text)', 'EXECUTE'),
  'Authenticated clients do not receive the public guest submission function'
);

select ok(
  (select prosecdef from pg_proc where oid = 'public.submit_invitation_rsvp(text,text,boolean,integer,text)'::regprocedure),
  'RSVP function uses a controlled definer context'
);

select ok(
  pg_catalog.pg_get_viewdef('public.published_invitation_pages'::regclass) like '%welcome_message%',
  'Guest-safe invitation view includes the bounded welcome message'
);

select * from finish();
rollback;
