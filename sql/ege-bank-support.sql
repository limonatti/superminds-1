-- Additive support for the independently published EGE practice bank.
-- No answer keys, transcripts, student data or credentials in this migration.
create table public.ege_bank_reviews (
 student_id uuid not null references public.profiles(user_id) on delete cascade,
 activity_id text not null check (activity_id like 'bank-%' and length(activity_id)<120),
 teacher_id uuid not null references public.profiles(user_id),
 feedback text not null check (length(feedback) between 1 and 12000),
 status text not null default 'rework' check(status in ('rework','reviewed')),
 updated_at timestamptz not null default now(),
 primary key(student_id,activity_id)
);
alter table public.ege_bank_reviews enable row level security;
alter table public.ege_bank_reviews force row level security;
revoke all on public.ege_bank_reviews from public, anon, authenticated;
grant select,insert,update on public.ege_bank_reviews to authenticated;
grant all on public.ege_bank_reviews to service_role;
create function private.ege_bank_can_review(p_student uuid) returns boolean
language sql stable security definer set search_path='' as $fn$
 select exists(select 1 from public.profiles t,public.profiles s
 where t.user_id=(select auth.uid()) and s.user_id=p_student and s.role='student'
 and (t.role='admin' or (t.role='teacher' and s.teacher_id=t.user_id)));
$fn$;
revoke all on function private.ege_bank_can_review(uuid) from public,anon;
grant execute on function private.ege_bank_can_review(uuid) to authenticated;
create policy ege_bank_review_read on public.ege_bank_reviews for select to authenticated using (
 student_id=(select auth.uid()) or private.ege_bank_can_review(student_id)
);
create policy ege_bank_review_insert on public.ege_bank_reviews for insert to authenticated with check (
 teacher_id=(select auth.uid()) and private.ege_bank_can_review(student_id)
);
create policy ege_bank_review_update on public.ege_bank_reviews for update to authenticated using (
 private.ege_bank_can_review(student_id)
) with check (
 teacher_id=(select auth.uid()) and private.ege_bank_can_review(student_id)
);
create index ege_bank_reviews_teacher_idx on public.ege_bank_reviews(teacher_id);

-- Deliberately releases only the listening transcript, after a saved attempt.
-- Keys, teacher explanations and model answers remain teacher-only.
create function private.ege_bank_transcript_impl(p_activity_id text)
returns text language plpgsql security definer set search_path='' as $fn$
declare uid uuid:=auth.uid(); permitted boolean;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid and not coalesce(is_anonymous,false)) then
  raise exception 'Войдите в аккаунт' using errcode='42501';
 end if;
 select exists(select 1 from public.profiles where user_id=uid and role in ('teacher','admin')) or exists(
  select 1 from public.progress where user_id=uid and data->'__coursework'->'ege-kordik'->p_activity_id->>'done'='true'
 ) into permitted;
 if not permitted then raise exception 'Сначала сохраните свою попытку для разбора' using errcode='42501'; end if;
 return (select data->'blocks'->p_activity_id->>'transcript' from public.course_teacher_materials where resource_id='ege-bank-2027-v1');
end
$fn$;
revoke all on function private.ege_bank_transcript_impl(text) from public,anon;
grant execute on function private.ege_bank_transcript_impl(text) to authenticated;
create function public.ege_bank_transcript(p_activity_id text) returns text language sql security invoker set search_path='' as $fn$ select private.ege_bank_transcript_impl(p_activity_id); $fn$;
revoke all on function public.ege_bank_transcript(text) from public,anon;
grant execute on function public.ege_bank_transcript(text) to authenticated;
