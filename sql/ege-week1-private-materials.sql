-- Approved additive backend for teacher-only course material and private grading.
-- No answer keys, teaching notes or private PDF payloads belong in this SQL/Git.
-- Supabase CLI is unavailable on this host; apply with the migration API.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

create table public.course_teacher_materials (
  resource_id text primary key check (char_length(resource_id) between 1 and 200),
  data jsonb not null check (jsonb_typeof(data) = 'object')
);
alter table public.course_teacher_materials enable row level security;
alter table public.course_teacher_materials force row level security;
revoke all on table public.course_teacher_materials from public, anon, authenticated;
grant select on table public.course_teacher_materials to authenticated;
grant all on table public.course_teacher_materials to service_role;

create policy course_teacher_materials_teacher_read
on public.course_teacher_materials for select to authenticated
using (
  exists (
    select 1 from public.profiles as p
    where p.user_id = (select auth.uid()) and p.role in ('teacher', 'admin')
  )
);

-- Preserve existing ordinary profile INSERT/UPDATE column grants and policies.
-- Authorization columns role/is_owner already have no client write privileges.
revoke truncate, references, trigger on table public.profiles from anon, authenticated;

create function private.coursework_normalize_answer(p_value text)
returns text language sql immutable strict security invoker set search_path = ''
as $function$
  select pg_catalog.btrim(
    pg_catalog.regexp_replace(
      pg_catalog.btrim(
        pg_catalog.regexp_replace(
          pg_catalog.lower(
            pg_catalog.replace(
              pg_catalog.translate(p_value, '‘’ʼ＇', pg_catalog.repeat(pg_catalog.chr(39), 4)),
              pg_catalog.chr(160), ' '
            )
          ),
          '[[:space:]]+', ' ', 'g'
        )
      ),
      '[.!?]+$', '', 'g'
    )
  );
$function$;
revoke all on function private.coursework_normalize_answer(text)
  from public, anon, authenticated, service_role;

create function private.coursework_grade_private_impl(
  p_resource_id text, p_activity_id text, p_answers jsonb
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_teacher boolean;
  v_data jsonb;
  v_block jsonb;
  v_key jsonb;
  v_input jsonb := coalesce(p_answers, '{}'::jsonb);
  v_results jsonb := '{}'::jsonb;
  v_field text;
  v_accepted jsonb;
  v_value jsonb;
  v_text text;
  v_status text;
  v_gradeable boolean;
  v_match boolean;
  v_manual boolean := false;
  v_hide_diagnostic boolean := false;
  v_correct integer := 0;
  v_total integer := 0;
begin
  -- Check the current database account as well as the JWT subject.
  -- Anonymous Auth accounts and deleted accounts are not valid learners here.
  if v_uid is null or not exists (
    select 1 from auth.users as u
    where u.id = v_uid and not coalesce(u.is_anonymous, false)
  ) then
    raise exception 'COURSEWORK_LOGIN_REQUIRED' using errcode = '42501';
  end if;

  if p_resource_id is null or char_length(p_resource_id) not between 1 and 200
     or p_activity_id is null or char_length(p_activity_id) not between 1 and 200 then
    raise exception 'COURSEWORK_INVALID_REQUEST' using errcode = '22023';
  end if;
  if pg_catalog.jsonb_typeof(v_input) is distinct from 'object'
     or pg_catalog.octet_length(v_input::text) > 65536 then
    raise exception 'COURSEWORK_INVALID_ANSWERS' using errcode = '22023';
  end if;
  if (select count(*) from pg_catalog.jsonb_object_keys(v_input)) > 128 then
    raise exception 'COURSEWORK_TOO_MANY_ANSWERS' using errcode = '22023';
  end if;
  for v_field, v_value in select key, value from pg_catalog.jsonb_each(v_input) loop
    if char_length(v_field) not between 1 and 200
       or pg_catalog.jsonb_typeof(v_value) not in ('string', 'null')
       or char_length(coalesce(v_value #>> '{}', '')) > 2000 then
      raise exception 'COURSEWORK_INVALID_ANSWER' using errcode = '22023';
    end if;
  end loop;

  select exists (
    select 1 from public.profiles as p
    where p.user_id = v_uid and p.role in ('teacher', 'admin')
  ) into v_teacher;

  select m.data into v_data from public.course_teacher_materials as m
  where m.resource_id = p_resource_id;
  if not found then
    raise exception 'COURSEWORK_NOT_AVAILABLE' using errcode = '42501';
  end if;

  v_block := v_data -> 'blocks' -> p_activity_id;
  if pg_catalog.jsonb_typeof(v_block) = 'object' then
    v_manual := coalesce(v_block -> 'manualReview' = 'true'::jsonb, false);
    v_hide_diagnostic := coalesce(v_block -> 'diagnostic' = 'true'::jsonb, false) and not v_teacher;
    v_key := v_block -> 'answers';
  end if;

  -- Legacy content and open activities have no automatic answer map.
  -- They deliberately return review, without echoing notes, models or keys.
  if pg_catalog.jsonb_typeof(v_key) = 'object' then
    if (select count(*) from pg_catalog.jsonb_object_keys(v_key)) > 256 then
      raise exception 'COURSEWORK_NOT_AVAILABLE' using errcode = '42501';
    end if;
    for v_field, v_accepted in select key, value from pg_catalog.jsonb_each(v_key) loop
      v_text := private.coursework_normalize_answer(coalesce(v_input ->> v_field, ''));
      v_gradeable := false;
      if pg_catalog.jsonb_typeof(v_accepted) = 'array' then
        v_gradeable := pg_catalog.jsonb_array_length(v_accepted) > 0 and not exists (
          select 1 from pg_catalog.jsonb_array_elements(v_accepted) as a(value)
          where pg_catalog.jsonb_typeof(a.value) <> 'string'
            or private.coursework_normalize_answer(a.value #>> '{}') = ''
        );
      end if;
      if v_gradeable and not v_hide_diagnostic then v_total := v_total + 1; end if;

      if v_text = '' then
        v_status := 'blank';
      elsif v_hide_diagnostic or not v_gradeable then
        v_status := 'review';
      else
        select exists (
          select 1 from pg_catalog.jsonb_array_elements_text(v_accepted) as a(value)
          where private.coursework_normalize_answer(a.value) = v_text
        ) into v_match;
        if v_match then
          v_status := 'correct';
          v_correct := v_correct + 1;
        elsif v_manual then
          v_status := 'review';
        else
          v_status := 'incorrect';
        end if;
      end if;
      v_results := v_results || pg_catalog.jsonb_build_object(v_field, v_status);
    end loop;
  end if;

  -- Ungraded/open submitted fields cannot inflate either score counter.
  for v_field, v_value in select key, value from pg_catalog.jsonb_each(v_input) loop
    if not v_results ? v_field then
      v_status := case
        when private.coursework_normalize_answer(coalesce(v_value #>> '{}', '')) = '' then 'blank'
        else 'review'
      end;
      v_results := v_results || pg_catalog.jsonb_build_object(v_field, v_status);
    end if;
  end loop;

  return pg_catalog.jsonb_build_object(
    'results', v_results,
    'score', pg_catalog.jsonb_build_object('correct', v_correct, 'total', v_total)
  );
end;
$function$;
revoke all on function private.coursework_grade_private_impl(text, text, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function private.coursework_grade_private_impl(text, text, jsonb) to authenticated;

create function public.coursework_grade_private(
  p_resource_id text, p_activity_id text, p_answers jsonb
)
returns jsonb language sql security invoker set search_path = ''
as $function$
  select private.coursework_grade_private_impl(p_resource_id, p_activity_id, p_answers);
$function$;
revoke all on function public.coursework_grade_private(text, text, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.coursework_grade_private(text, text, jsonb) to authenticated;

comment on table public.course_teacher_materials is
  'Private answer keys, explanations, models and teacher guides; client SELECT only for DB-assigned teacher/admin roles. Service/database writes only.';
comment on function public.coursework_grade_private(text, text, jsonb) is
  'Returns status-only per-field feedback and counters. No answer keys, notes, explanations or models. Student diagnostic responses are review with score 0/0.';

notify pgrst, 'reload schema';
