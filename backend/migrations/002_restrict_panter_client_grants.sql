-- Remove direct browser-role table access; the FastAPI backend uses service_role.
-- This migration changes permissions only and preserves all table data and schema.
begin;

do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'users',
        'panter_admin_requests',
        'panter_cvs',
        'panter_admin_notifications',
        'panter_ai_documents',
        'panter_ai_feedback',
        'panter_ai_knowledge',
        'panter_ai_training_runs',
        'panter_chat_messages',
        'panter_inspection_history',
        'panter_inspection_reports',
        'panter_operations_calendar',
        'panter_projects',
        'panter_shift_plan_audit',
        'panter_shift_plans',
        'panter_support_assignments',
        'panter_support_audit',
        'panter_support_requests'
    ]
    loop
        if to_regclass(format('public.%I', table_name)) is not null then
            execute format(
                'revoke all privileges on table public.%I from public, anon, authenticated',
                table_name
            );
            execute format(
                'grant select, insert, update, delete on table public.%I to service_role',
                table_name
            );
        end if;
    end loop;
end
$$;

commit;
