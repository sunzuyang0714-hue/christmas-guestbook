-- 圣诞留言树共享留言库
-- 在 Supabase SQL Editor 中运行。公开访客可以提交留言，只能读取已审核通过的内容；
-- 管理后台通过管理员账号查看、审核和删除所有留言。

create extension if not exists pgcrypto;

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default '匿名' check (char_length(display_name) between 1 and 24),
  message text not null check (char_length(message) between 1 and 100),
  slot_index smallint not null check (slot_index between 0 and 27),
  color text not null default '#f2d98e' check (color in ('#f2d98e','#b7d8bc','#e9b7a6','#d1d8ef','#f5e9c8')),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz not null default now(),
  constraint one_wish_per_tree_position unique (slot_index)
);

alter table public.wishes enable row level security;
revoke all on public.wishes from anon, authenticated;
grant insert on public.wishes to anon;
grant select, update, delete on public.wishes to authenticated;

drop policy if exists "Anyone may submit a wish for moderation" on public.wishes;
create policy "Anyone may submit a wish for moderation"
  on public.wishes for insert to anon
  with check (status = 'pending');

drop policy if exists "Public may read approved wishes" on public.wishes;
create policy "Public may read approved wishes"
  on public.wishes for select to anon
  using (status = 'approved');

drop policy if exists "Signed-in administrator may read wishes" on public.wishes;
create policy "Signed-in administrator may read wishes"
  on public.wishes for select to authenticated
  using (true);

drop policy if exists "Signed-in administrator may approve wishes" on public.wishes;
create policy "Signed-in administrator may approve wishes"
  on public.wishes for update to authenticated
  using (true)
  with check (status in ('pending','approved'));

drop policy if exists "Signed-in administrator may delete wishes" on public.wishes;
create policy "Signed-in administrator may delete wishes"
  on public.wishes for delete to authenticated
  using (true);

create index if not exists wishes_approved_created_at_idx
  on public.wishes (created_at desc) where status = 'approved';

-- 启用批准后新祝福的实时显示（可重复执行）。
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wishes'
     ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end $$;

-- 在 Supabase Authentication 设置中关闭公开注册，并仅通过控制台创建你的管理员账号。
-- 如果以后希望更多人一起管理，再单独设计管理员角色，勿开放普通访客注册。
