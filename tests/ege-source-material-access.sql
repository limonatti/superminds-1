-- Tests the actual published source-course resource with disposable identities.
-- Never modify a real learner. The entire transaction is rolled back.
begin;
select set_config('test.source.student',gen_random_uuid()::text,true),
       set_config('test.source.teacher',gen_random_uuid()::text,true);
insert into auth.users(id,is_anonymous) values
 (current_setting('test.source.student')::uuid,false),
 (current_setting('test.source.teacher')::uuid,false);
insert into public.profiles(user_id,name,role) values
 (current_setting('test.source.student')::uuid,'Source QA rollback student','student'),
 (current_setting('test.source.teacher')::uuid,'Source QA rollback teacher','teacher');
select set_config('request.jwt.claim.sub',current_setting('test.source.student'),true),
       set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('test.source.student'),'role','authenticated','user_metadata',jsonb_build_object('role','teacher'))::text,true);
set local role authenticated;
do $test$
declare result jsonb;
begin
 if exists(select 1 from public.course_teacher_materials where resource_id='ege-kordik-source-20261208') then
   raise exception 'FAIL: student can read original-course teacher resource';
 end if;
 result:=public.coursework_grade_private('ege-kordik-source-20261208','w1s-lesson1-source-1','{"2":"niece","3":"wrong"}');
 if result#>>'{results,2}' <> 'correct' or result#>>'{results,3}' <> 'incorrect' then
   raise exception 'FAIL: original closed-task grading';
 end if;
 if result::text like '%niece%' or result::text like '%answers%' or result::text like '%explanations%' then
   raise exception 'FAIL: grading exposes keys';
 end if;
 result:=public.coursework_grade_private('ege-kordik-source-20261208','w1s-lesson3-source-4','{"1":"He works seventy hours each week."}');
 if result#>>'{results,1}' <> 'review' then
   raise exception 'FAIL: factual paraphrase must be reviewed, not marked wrong';
 end if;
end;
$test$;
select set_config('request.jwt.claim.sub',current_setting('test.source.teacher'),true),
       set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('test.source.teacher'),'role','authenticated')::text,true);
do $test$
declare material jsonb;
begin
 select data into material from public.course_teacher_materials where resource_id='ege-kordik-source-20261208';
 if material is null or length(material->>'guideMarkdown')<10000 then
   raise exception 'FAIL: teacher guide unavailable';
 end if;
 if length(material#>>'{downloads,teacher-week1.pdf,base64}')<10000 then
   raise exception 'FAIL: teacher PDF unavailable';
 end if;
 if material#>>'{blocks,w1s-lesson1-source-1,answers,2,0}' <> 'niece' then
   raise exception 'FAIL: teacher original key unavailable';
 end if;
 if not material->'blocks' ? 'w1i-wed-family' then
   raise exception 'FAIL: archived intensive teacher material lost';
 end if;
end;
$test$;
reset role;
rollback;
select 'PASS: actual source-course teacher guide/PDF and keys available to teacher; student denied; status-only grading and paraphrase review; history retained; synthetic identities rolled back.' as result;
