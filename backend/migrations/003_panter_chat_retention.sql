-- Optional, manual-only chat retention helper.
-- Creating this function does not delete any rows or schedule automatic cleanup.
begin;

create or replace function public.prune_panter_chat_messages_before(
    p_before timestamptz
)
returns bigint
language plpgsql
set search_path = pg_catalog
as $$
declare
    deleted_rows bigint;
begin
    if p_before is null then
        raise exception 'A retention cutoff timestamp is required';
    end if;

    delete from public.panter_chat_messages
    where data->>'created_at' is not null
      and (data->>'created_at')::timestamptz < p_before;

    get diagnostics deleted_rows = row_count;
    return deleted_rows;
end
$$;

revoke all on function public.prune_panter_chat_messages_before(timestamptz)
    from public, anon, authenticated;
grant execute on function public.prune_panter_chat_messages_before(timestamptz)
    to service_role;

commit;
