-- Synthetic users and work only. Every write rolls back.
begin;
select set_config('test.eb.teacher',gen_random_uuid()::text,true),set_config('test.eb.student',gen_random_uuid()::text,true),set_config('test.eb.other',gen_random_uuid()::text,true),set_config('test.eb.stranger',gen_random_uuid()::text,true);
insert into auth.users(id,is_anonymous) values(current_setting('test.eb.teacher')::uuid,false),(current_setting('test.eb.student')::uuid,false),(current_setting('test.eb.other')::uuid,false),(current_setting('test.eb.stranger')::uuid,false);
insert into public.profiles(user_id,name,role) values(current_setting('test.eb.teacher')::uuid,'QA bank teacher','teacher'),(current_setting('test.eb.stranger')::uuid,'QA stranger','teacher'),(current_setting('test.eb.other')::uuid,'QA other student','student');
insert into public.profiles(user_id,name,role,teacher_id) values(current_setting('test.eb.student')::uuid,'QA bank student','student',current_setting('test.eb.teacher')::uuid);
select set_config('request.jwt.claim.sub',current_setting('test.eb.student'),true);
set local role authenticated;
do $test$ declare r jsonb;begin
 if (select count(*) from public.course_teacher_materials where resource_id='ege-bank-2027-v1')<>0 then raise exception 'Student can read keys';end if;
 begin perform public.ege_bank_transcript('bank-l1-2027');raise exception 'Transcript released before saved attempt';exception when insufficient_privilege then null;end;
 r:=public.save_course_work(current_setting('test.eb.student')::uuid,'ege-kordik','{"bank-l1-2027":{"done":true,"values":["7"],"updatedAt":1796990000000}}'::jsonb);
 if length(public.ege_bank_transcript('bank-l1-2027'))<100 then raise exception 'Transcript missing';end if;
 begin insert into public.ege_bank_reviews(student_id,activity_id,teacher_id,feedback) values(current_setting('test.eb.student')::uuid,'bank-w37-exam-1',current_setting('test.eb.student')::uuid,'forged');raise exception 'Student wrote review';exception when insufficient_privilege then null;end;
end $test$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('test.eb.teacher'),true);
set local role authenticated;
do $test$ declare b record;f record;r jsonb;a jsonb; n integer:=0;begin
 if (select count(*) from public.course_teacher_materials where resource_id='ege-bank-2027-v1')<>1 then raise exception 'Teacher cannot read keys';end if;
 for b in select key,value from jsonb_each((select data->'blocks' from public.course_teacher_materials where resource_id='ege-bank-2027-v1')) loop
  if b.value ? 'answers' then
   select jsonb_object_agg(key,value->0) into a from jsonb_each(b.value->'answers');
   r:=public.coursework_grade_private('ege-bank-2027-v1',b.key,a);
   if exists(select 1 from jsonb_each_text(r->'results') where value<>'correct') then raise exception 'Correct key rejected for %',b.key;end if;
   for f in select key,value from jsonb_each(b.value->'answers') loop n:=n+1;end loop;
  end if;
 end loop;
 if n<>206 then raise exception 'Wrong number of auto-checked fields: %',n;end if;
 insert into public.ege_bank_reviews(student_id,activity_id,teacher_id,feedback,status) values(current_setting('test.eb.student')::uuid,'bank-w37-exam-1',current_setting('test.eb.teacher')::uuid,'QA rollback feedback','rework');
 update public.ege_bank_reviews set status='reviewed' where student_id=current_setting('test.eb.student')::uuid;
 if not exists(select 1 from public.ege_bank_reviews where student_id=current_setting('test.eb.student')::uuid and status='reviewed') then raise exception 'Teacher update failed';end if;
 begin insert into public.ege_bank_reviews(student_id,activity_id,teacher_id,feedback) values(current_setting('test.eb.other')::uuid,'bank-w37-exam-1',current_setting('test.eb.teacher')::uuid,'forbidden');raise exception 'Unlinked student review allowed';exception when insufficient_privilege then null;end;
end $test$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('test.eb.student'),true);
set local role authenticated;
do $test$ begin
 if (select count(*) from public.ege_bank_reviews where student_id=current_setting('test.eb.student')::uuid)<>1 then raise exception 'Own feedback not visible';end if;
 update public.ege_bank_reviews set feedback='forged' where student_id=current_setting('test.eb.student')::uuid;
 if exists(select 1 from public.ege_bank_reviews where feedback='forged') then raise exception 'Student modified feedback';end if;
end $test$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('test.eb.stranger'),true);
set local role authenticated;
do $test$ begin
 if (select count(*) from public.ege_bank_reviews where student_id=current_setting('test.eb.student')::uuid)<>0 then raise exception 'Stranger read review';end if;
 update public.ege_bank_reviews set feedback='forged' where student_id=current_setting('test.eb.student')::uuid;
 if found then raise exception 'Stranger changed review';end if;
end $test$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('test.eb.other'),true);
set local role authenticated;
do $test$ begin
 if (select count(*) from public.ege_bank_reviews)<>0 then raise exception 'Other student read review';end if;
 begin perform public.ege_bank_transcript('bank-l1-2027');raise exception 'Another account unlocks transcript';exception when insufficient_privilege then null;end;
end $test$;
reset role;
set local role anon;
do $test$ begin
 begin perform public.ege_bank_transcript('bank-l1-2027');raise exception 'Anon transcript access';exception when insufficient_privilege then null;end;
 begin perform 1 from public.course_teacher_materials;raise exception 'Anon key access';exception when insufficient_privilege then null;end;
 begin perform 1 from public.ege_bank_reviews;raise exception 'Anon review access';exception when insufficient_privilege then null;end;
end $test$;
reset role;
rollback;
select 'PASS: 206 keys, student/teacher/stranger/guest access, transcript unlock and feedback; all synthetic writes rolled back' as result;
