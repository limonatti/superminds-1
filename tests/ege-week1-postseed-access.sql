-- Post-seed verification of the TWO real resources, without copying their content.
-- Actual resources are only SELECTed; accounts below are synthetic and rolled back.
begin;
do $test$
begin
  if (select count(*) from public.course_teacher_materials) <> 2 then
    raise exception 'POST_SEED_NOT_READY: expected exactly two resources';
  end if;
end;
$test$;

select set_config('test.ps.student',gen_random_uuid()::text,true),
       set_config('test.ps.teacher',gen_random_uuid()::text,true),
       set_config('test.ps.admin',gen_random_uuid()::text,true);
insert into auth.users(id,is_anonymous) values
  (current_setting('test.ps.student')::uuid,false),
  (current_setting('test.ps.teacher')::uuid,false),
  (current_setting('test.ps.admin')::uuid,false);
insert into public.profiles(user_id,name,role) values
  (current_setting('test.ps.student')::uuid,'QA post-seed rollback student','student'),
  (current_setting('test.ps.teacher')::uuid,'QA post-seed rollback teacher','teacher'),
  (current_setting('test.ps.admin')::uuid,'QA post-seed rollback admin','admin');

-- Only public identifiers and one synthetic response per block become probes.
-- No accepted-answer value, note, model, guide or PDF is copied or printed.
select set_config('test.ps.probes',coalesce((
  select jsonb_agg(jsonb_build_object(
    'resource',m.resource_id,
    'activity',coalesce(b.key,'__qa_legacy_probe'),
    'diagnostic',coalesce(b.value->'diagnostic'='true'::jsonb,false),
    'input',jsonb_build_object(coalesce(f.key,'__qa_open_probe'),'__qa_response_not_a_course_answer__')
  ))::text
  from public.course_teacher_materials m
  left join lateral jsonb_each(case when jsonb_typeof(m.data->'blocks')='object' then m.data->'blocks' else '{}'::jsonb end) b on true
  left join lateral (
    select key from jsonb_object_keys(case when jsonb_typeof(b.value->'answers')='object' then b.value->'answers' else '{}'::jsonb end) as a(key)
    order by key limit 1
  ) f on true
),'[]'),true);

select set_config('request.jwt.claim.sub',current_setting('test.ps.student'),true),
       set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('test.ps.student'),'role','authenticated','user_metadata',jsonb_build_object('role','teacher','is_owner',true))::text,true);
set local role authenticated;
do $test$
declare probe jsonb; result jsonb;
begin
  if (select count(*) from public.course_teacher_materials) <> 0 then raise exception 'FAIL: student sees actual private resources'; end if;
  if has_column_privilege('authenticated','public.profiles','role','INSERT,UPDATE') or has_column_privilege('authenticated','public.profiles','is_owner','INSERT,UPDATE') then raise exception 'FAIL: role escalation privileges'; end if;
  begin
    update public.profiles set role='teacher' where user_id=auth.uid();
    raise exception 'FAIL: direct role escalation succeeded';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set is_owner=true where user_id=auth.uid();
    raise exception 'FAIL: direct owner escalation succeeded';
  exception when insufficient_privilege then null; end;
  begin
    perform public.set_role(auth.uid(),'teacher');
    raise exception 'FAIL: RPC role escalation succeeded';
  exception when raise_exception then
    if sqlerrm <> 'Роли выдаёт только владелец платформы' then raise; end if;
  end;

  for probe in select value from jsonb_array_elements(current_setting('test.ps.probes')::jsonb) loop
    result := public.coursework_grade_private(probe->>'resource',probe->>'activity',probe->'input');
    if jsonb_typeof(result) <> 'object' or (select count(*) from jsonb_object_keys(result)) <> 2 or not (result ?& array['results','score']) then raise exception 'FAIL: unexpected RPC response envelope'; end if;
    if jsonb_typeof(result->'results') <> 'object' or jsonb_typeof(result->'score') <> 'object' then raise exception 'FAIL: invalid RPC response shape'; end if;
    if exists(select 1 from jsonb_each(result->'results') e where jsonb_typeof(e.value)<>'string' or e.value #>> '{}' not in ('correct','incorrect','blank','review')) then raise exception 'FAIL: RPC returned non-status field data'; end if;
    if (select count(*) from jsonb_object_keys(result->'score')) <> 2 or not (result->'score' ?& array['correct','total']) or jsonb_typeof(result #> '{score,correct}') <> 'number' or jsonb_typeof(result #> '{score,total}') <> 'number' then raise exception 'FAIL: score returned private/non-numeric data'; end if;
    if (result #>> '{score,correct}')::integer < 0 or (result #>> '{score,total}')::integer < (result #>> '{score,correct}')::integer then raise exception 'FAIL: invalid counters'; end if;
    if probe->'diagnostic'='true'::jsonb then
      if result->'score' <> '{"correct":0,"total":0}'::jsonb or exists(select 1 from jsonb_each_text(result->'results') e where e.value not in ('review','blank')) then raise exception 'FAIL: student diagnostic correctness exposed'; end if;
    end if;
  end loop;
end;
$test$;

select set_config('request.jwt.claim.sub',current_setting('test.ps.teacher'),true),set_config('request.jwt.claims','{}',true);
do $test$
begin
  if (select count(*) from public.course_teacher_materials) <> 2 then raise exception 'FAIL: teacher cannot read exactly two actual resources'; end if;
  if has_table_privilege('authenticated','public.course_teacher_materials','INSERT,UPDATE,DELETE,TRUNCATE') then raise exception 'FAIL: teacher client can write'; end if;
end;
$test$;
select set_config('request.jwt.claim.sub',current_setting('test.ps.admin'),true);
do $test$
begin
  if (select count(*) from public.course_teacher_materials) <> 2 then raise exception 'FAIL: admin cannot read exactly two actual resources'; end if;
end;
$test$;

reset role;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claims','{}',true);
set local role anon;
do $test$
begin
  begin
    perform 1 from public.course_teacher_materials;
    raise exception 'FAIL: anon reads actual materials';
  exception when insufficient_privilege then null; end;
  begin
    perform public.coursework_grade_private('__qa_probe','__qa_probe','{}');
    raise exception 'FAIL: anon executes grader';
  exception when insufficient_privilege then null; end;
end;
$test$;
reset role;
rollback;
select jsonb_build_object(
  'result','PASS: actual resources protected, teacher/admin see 2, student sees 0, anon denied, all real blocks return statuses only, student diagnostics hidden, role escalation denied; rollback complete',
  'actual_resource_count',(select count(*) from public.course_teacher_materials),
  'temporary_profile_count',(select count(*) from public.profiles where name like 'QA post-seed rollback%')
) as verification;
