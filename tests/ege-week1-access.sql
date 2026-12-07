-- Synthetic fixtures only. Always execute this entire file in one connection.
-- No real answers/notes, real accounts, messages or Storage objects are used.
-- A failure aborts the transaction. Success ends with ROLLBACK.
begin;

select set_config('test.cw.student',gen_random_uuid()::text,true),
       set_config('test.cw.teacher',gen_random_uuid()::text,true),
       set_config('test.cw.admin',gen_random_uuid()::text,true),
       set_config('test.cw.anonymous',gen_random_uuid()::text,true),
       set_config('test.cw.newuser',gen_random_uuid()::text,true),
       set_config('test.cw.resource','__qa_coursework_'||gen_random_uuid()::text,true),
       set_config('test.cw.legacy','__qa_coursework_'||gen_random_uuid()::text,true);

insert into auth.users(id,is_anonymous) values
  (current_setting('test.cw.student')::uuid,false),
  (current_setting('test.cw.teacher')::uuid,false),
  (current_setting('test.cw.admin')::uuid,false),
  (current_setting('test.cw.anonymous')::uuid,true),
  (current_setting('test.cw.newuser')::uuid,false);
insert into public.profiles(user_id,name,role) values
  (current_setting('test.cw.student')::uuid,'QA rollback student','student'),
  (current_setting('test.cw.teacher')::uuid,'QA rollback teacher','teacher'),
  (current_setting('test.cw.admin')::uuid,'QA rollback admin','admin'),
  (current_setting('test.cw.anonymous')::uuid,'QA rollback anonymous','student');

insert into public.course_teacher_materials(resource_id,data) values
  (current_setting('test.cw.resource'),
   $fixture${"blocks":{
     "standard":{"answers":{"a":["I'm ready"],"b":["fixture-beta"],"c":["fixture-gamma"],"open":[]},"explanations":{"a":"PRIVATE_EXPLANATION_SENTINEL"},"notes":"PRIVATE_NOTE_SENTINEL","models":["PRIVATE_MODEL_SENTINEL"]},
     "punctuation":{"answers":{"apostrophe":["don't"],"hyphen":["mother-in-law"],"terminal":["fixture-sentence"]}},
     "manual":{"manualReview":true,"answers":{"a":["fixture-alpha"],"open":[]}},
     "diagnostic":{"diagnostic":true,"answers":{"a":["fixture-alpha"],"b":["fixture-beta"]}}
   },"guideMarkdown":"PRIVATE_GUIDE_SENTINEL"}$fixture$::jsonb),
  (current_setting('test.cw.legacy'),'{"guideMarkdown":"PRIVATE_LEGACY_GUIDE_SENTINEL","legacyNotes":"PRIVATE_LEGACY_NOTE_SENTINEL"}');

do $test$
begin
  if not exists(select 1 from pg_class where oid='public.course_teacher_materials'::regclass and relrowsecurity and relforcerowsecurity) then raise exception 'FAIL: material RLS'; end if;
  if has_table_privilege('anon','public.course_teacher_materials','SELECT') then raise exception 'FAIL: anon table SELECT grant'; end if;
  if not has_table_privilege('authenticated','public.course_teacher_materials','SELECT') then raise exception 'FAIL: missing authenticated SELECT'; end if;
  if has_table_privilege('authenticated','public.course_teacher_materials','INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') then raise exception 'FAIL: client material writes'; end if;
  if has_table_privilege('authenticated','public.profiles','TRUNCATE,REFERENCES,TRIGGER') or has_table_privilege('anon','public.profiles','TRUNCATE,REFERENCES,TRIGGER') then raise exception 'FAIL: profile unsafe grants'; end if;
  if has_column_privilege('authenticated','public.profiles','role','INSERT,UPDATE') or has_column_privilege('authenticated','public.profiles','is_owner','INSERT,UPDATE') then raise exception 'FAIL: profile role escalation grants'; end if;
  if not has_column_privilege('authenticated','public.profiles','name','UPDATE') or not has_column_privilege('authenticated','public.profiles','course','UPDATE') then raise exception 'FAIL: ordinary profile access regressed'; end if;
  if has_function_privilege('anon','public.coursework_grade_private(text,text,jsonb)','EXECUTE') or has_function_privilege('anon','private.coursework_grade_private_impl(text,text,jsonb)','EXECUTE') then raise exception 'FAIL: anon RPC grant'; end if;
  if not exists(select 1 from pg_proc where oid='private.coursework_grade_private_impl(text,text,jsonb)'::regprocedure and prosecdef and proconfig @> array['search_path=""']) then raise exception 'FAIL: private definer/search_path'; end if;
  if not exists(select 1 from pg_proc where oid='public.coursework_grade_private(text,text,jsonb)'::regprocedure and not prosecdef and proconfig @> array['search_path=""']) then raise exception 'FAIL: invoker wrapper/search_path'; end if;
  if has_schema_privilege('authenticated','private','CREATE') or has_schema_privilege('anon','private','USAGE') then raise exception 'FAIL: private schema grants'; end if;
end;
$test$;

-- Student with forged user_metadata remains a student: only DB profiles authorize.
select set_config('request.jwt.claim.sub',current_setting('test.cw.student'),true),
       set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('test.cw.student'),'role','authenticated','user_metadata',jsonb_build_object('role','teacher','is_owner',true))::text,true);
set local role authenticated;
do $test$
declare r jsonb;
begin
  if exists(select 1 from public.course_teacher_materials where resource_id=current_setting('test.cw.resource')) then raise exception 'FAIL: student reads private materials'; end if;
  begin
    update public.profiles set role='teacher' where user_id=auth.uid();
    raise exception 'FAIL: student role update permitted';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set is_owner=true where user_id=auth.uid();
    raise exception 'FAIL: student owner update permitted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.set_role(auth.uid(),'teacher');
    raise exception 'FAIL: student set_role permitted';
  exception when raise_exception then
    if sqlerrm <> 'Роли выдаёт только владелец платформы' then raise; end if;
  end;
  begin
    update public.course_teacher_materials set data='{}' where resource_id=current_setting('test.cw.resource');
    raise exception 'FAIL: student overwrites private material';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.course_teacher_materials where resource_id=current_setting('test.cw.resource');
    raise exception 'FAIL: student deletes private material';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.course_teacher_materials(resource_id,data) values('__qa_forbidden','{}');
    raise exception 'FAIL: student inserts private material';
  exception when insufficient_privilege then null; end;

  r := public.coursework_grade_private(current_setting('test.cw.resource'),'standard',jsonb_build_object('a',E'  I’M  \nREADY!  ','b','wrong','open','unlisted free answer','extra','forged'));
  if r <> '{"results":{"a":"correct","b":"incorrect","c":"blank","open":"review","extra":"review"},"score":{"correct":1,"total":3}}'::jsonb then raise exception 'FAIL: status-only standard grading/normalization'; end if;
  if r::text like '%PRIVATE_%' or r::text like '%fixture-%' or r::text like '%ready%' or r::text like '%unlisted%' then raise exception 'FAIL: private/input content leaked'; end if;

  r := public.coursework_grade_private(current_setting('test.cw.resource'),'punctuation','{"apostrophe":"dont","hyphen":"mother in law","terminal":"FIXTURE-SENTENCE?!"}');
  if r <> '{"results":{"apostrophe":"incorrect","hyphen":"incorrect","terminal":"correct"},"score":{"correct":1,"total":3}}'::jsonb then raise exception 'FAIL: apostrophe/hyphen lost in normalization'; end if;

  r := public.coursework_grade_private(current_setting('test.cw.resource'),'manual','{"a":"another valid idea","open":"free response"}');
  if r <> '{"results":{"a":"review","open":"review"},"score":{"correct":0,"total":1}}'::jsonb then raise exception 'FAIL: manual review treated as incorrect'; end if;
  r := public.coursework_grade_private(current_setting('test.cw.resource'),'manual','{"a":"fixture-alpha"}');
  if r <> '{"results":{"a":"correct","open":"blank"},"score":{"correct":1,"total":1}}'::jsonb then raise exception 'FAIL: manual exact-match recognition'; end if;

  r := public.coursework_grade_private(current_setting('test.cw.resource'),'diagnostic','{"a":"fixture-alpha","b":"wrong"}');
  if r <> '{"results":{"a":"review","b":"review"},"score":{"correct":0,"total":0}}'::jsonb then raise exception 'FAIL: student diagnostic correctness leaked'; end if;
  r := public.coursework_grade_private(current_setting('test.cw.resource'),'diagnostic','{}');
  if r <> '{"results":{"a":"blank","b":"blank"},"score":{"correct":0,"total":0}}'::jsonb then raise exception 'FAIL: diagnostic blank handling'; end if;
  r := public.coursework_grade_private(current_setting('test.cw.legacy'),'legacy','{"essay":"some text","empty":"  "}');
  if r <> '{"results":{"essay":"review","empty":"blank"},"score":{"correct":0,"total":0}}'::jsonb then raise exception 'FAIL: legacy no-grader handling'; end if;

  begin
    perform public.coursework_grade_private(current_setting('test.cw.resource'),'standard','[]');
    raise exception 'FAIL: array payload accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.coursework_grade_private(current_setting('test.cw.resource'),'standard','{"a":{"guess":"fixture-alpha"}}');
    raise exception 'FAIL: nested answer accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.coursework_grade_private(current_setting('test.cw.resource'),'standard',jsonb_build_object('a',repeat('x',2001)));
    raise exception 'FAIL: oversized answer accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.coursework_grade_private('__qa_missing_resource','standard','{}');
    raise exception 'FAIL: unknown resource accepted';
  exception when insufficient_privilege then null; end;
end;
$test$;

-- A newly registered user cannot INSERT a teacher role.
select set_config('request.jwt.claim.sub',current_setting('test.cw.newuser'),true),set_config('request.jwt.claims','{}',true);
do $test$
begin
  begin
    insert into public.profiles(user_id,role) values(auth.uid(),'teacher');
    raise exception 'FAIL: role set during profile INSERT';
  exception when insufficient_privilege then null; end;
  insert into public.profiles(user_id,name,course) values(auth.uid(),'QA rollback new student','ege-kordik');
  if (select role from public.profiles where user_id=auth.uid()) <> 'student' then raise exception 'FAIL: profile default not student'; end if;
end;
$test$;

-- Teacher: SELECT allowed, writes denied, diagnostic feedback allowed.
select set_config('request.jwt.claim.sub',current_setting('test.cw.teacher'),true);
do $test$
declare r jsonb;
begin
  if not exists(select 1 from public.course_teacher_materials where resource_id=current_setting('test.cw.resource') and data->>'guideMarkdown'='PRIVATE_GUIDE_SENTINEL') then raise exception 'FAIL: teacher cannot read guide'; end if;
  r := public.coursework_grade_private(current_setting('test.cw.resource'),'diagnostic','{"a":"fixture-alpha","b":"wrong"}');
  if r <> '{"results":{"a":"correct","b":"incorrect"},"score":{"correct":1,"total":2}}'::jsonb then raise exception 'FAIL: teacher diagnostic grading'; end if;
  begin
    update public.course_teacher_materials set data='{}' where resource_id=current_setting('test.cw.resource');
    raise exception 'FAIL: teacher client write permitted';
  exception when insufficient_privilege then null; end;
end;
$test$;
select set_config('request.jwt.claim.sub',current_setting('test.cw.admin'),true);
do $test$
begin
  if not exists(select 1 from public.course_teacher_materials where resource_id=current_setting('test.cw.resource')) then raise exception 'FAIL: admin cannot read material'; end if;
  if public.coursework_grade_private(current_setting('test.cw.resource'),'diagnostic','{"a":"fixture-alpha"}') #>> '{results,a}' <> 'correct' then raise exception 'FAIL: admin diagnostic grading'; end if;
end;
$test$;

-- Anonymous Auth accounts and missing JWT subjects cannot use the definer.
select set_config('request.jwt.claim.sub',current_setting('test.cw.anonymous'),true);
do $test$
begin
  begin
    perform public.coursework_grade_private(current_setting('test.cw.resource'),'standard','{}');
    raise exception 'FAIL: anonymous Auth account graded';
  exception when insufficient_privilege then null; end;
end;
$test$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claims','{}',true);
do $test$
begin
  begin
    perform private.coursework_grade_private_impl(current_setting('test.cw.resource'),'standard','{}');
    raise exception 'FAIL: missing JWT subject graded';
  exception when insufficient_privilege then null; end;
end;
$test$;

reset role;
set local role anon;
do $test$
begin
  begin
    perform 1 from public.course_teacher_materials;
    raise exception 'FAIL: anon table read permitted';
  exception when insufficient_privilege then null; end;
  begin
    perform public.coursework_grade_private(current_setting('test.cw.resource'),'standard','{}');
    raise exception 'FAIL: anon RPC permitted';
  exception when insufficient_privilege then null; end;
end;
$test$;
reset role;
set local role service_role;
do $test$
begin
  update public.course_teacher_materials set data=data||'{"service_write_verified":true}' where resource_id=current_setting('test.cw.resource');
  if not found then raise exception 'FAIL: service cannot write materials'; end if;
end;
$test$;
reset role;
rollback;
select 'PASS: teacher/admin read, student/anon denial, protected roles, service-only writes, private grader, diagnostics, manual review, legacy, normalization and input guards. Synthetic fixtures rolled back.' as result;
