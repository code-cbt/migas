-- Arsip Otomatis Chat Tamu (Default 24 jam, dapat diatur 12/24/48 jam)
-- Hanya memindahkan chat tamu (bukan Ortu/Siswa/Guru) ke chat_tamu_arsip
create or replace function public.arsipkan_chat_tamu_otomatis()
returns int
language plpgsql
security definer
as $$
declare
  v_hours int;
  v_moved int := 0;
begin
  select coalesce(guest_archive_hours, 24) into v_hours from public.admin_kontak where id = 1;

  with expired_guests as (
    select
      thread_key,
      max(sender) as guest_name,
      max(coalesce(target_admin, 'Admin 1')) as target_admin,
      min(created_at)::date as chat_date,
      count(*) as msg_cnt,
      jsonb_agg(jsonb_build_object('sender', sender, 'text', body_text, 'at', created_at) order by created_at) as snap
    from public.chat_messages
    where is_guest = true
      and created_at <= (now() - make_interval(hours => v_hours))
    group by thread_key
  ),
  inserted as (
    insert into public.chat_tamu_arsip (guest_name, target_admin, chat_date, message_count, snapshot_json)
    select guest_name, target_admin, chat_date, msg_cnt, snap from expired_guests
    returning id
  )
  delete from public.chat_messages m
  using expired_guests e
  where m.thread_key = e.thread_key and m.is_guest = true;

  get diagnostics v_moved = row_count;
  return v_moved;
end;
$$;

-- Jadwalkan tiap 1 jam via pg_cron (jika ekstensi aktif di Supabase)
-- select cron.schedule('arsip-tamu-tiap-jam', '0 * * * *', $$select public.arsipkan_chat_tamu_otomatis();$$);