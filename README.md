# 冬日来信 · 新年祝福树

访客提交新年祝福，只有管理员可以在独立后台查看。网页树上不会展示其他访客的留言。

## 部署

1. 在 Supabase SQL Editor 运行 `schema.sql`（已有 wishes 表则确认线上权限已应用为仅管理员读取）。
2. 在 Supabase Authentication 创建仅自己使用的账号，并关闭公开注册。
3. `config.js` 使用 Project URL 与 anon/publishable key。不要放 service_role/secret key。
4. 本目录部署到静态 HTTPS 托管。分享首页给访客，管理员从 `admin.html` 登录。

## 管理员授权

创建管理员账号后，在 Supabase SQL Editor 将邮箱换成自己的管理员邮箱并运行。只有加入名单的账号可以查看、审核、删除留言：

```sql
insert into public.wish_admins (user_id)
select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
on conflict (user_id) do nothing;
```

访客只有 INSERT 权限，没有读取留言的权限。页面支持通过 HTTPS 或本地静态服务器打开。

