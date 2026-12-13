# 冬日来信 · 圣诞留言树

这是一个访客留言页面和独立管理员审核页面。留言由不同访客共同写入 Supabase：访客只能提交待审核内容和读取已批准祝福；登录管理员可查看、批准、删除所有留言。

## 目录

- `index.html`：访客留言树
- `admin.html`：管理员登录和审核
- `schema.sql`：留言表与行级安全规则
- `config.js`：公开 Supabase 项目 URL 与 anon/publishable key

## 连接共享留言服务

1. 创建一个 Supabase 项目，在 SQL Editor 中运行 `schema.sql`。
2. 在 Authentication 设置中关闭公开注册，并创建仅你使用的管理员账号。
3. 在 `config.js` 填入 Project URL 与 anon/publishable key。**不要放 service_role/secret key，也不要把管理员密码写进文件。**
4. 将此目录部署到支持静态站点的 HTTPS 托管服务。部署后把 `index.html` 链接分享给访客；`admin.html` 是管理入口。

访客提交时不会立即公开，管理员审核通过后才会显示在树上。公开留言会显示在所有访客的页面中，因此页面提示访客不要填写联系方式或敏感个人信息。

## 预览

文件需要通过本地静态服务器或 HTTPS 打开，ES module 与 Supabase SDK 不支持直接以 `file://` 方式运行。尚未填写项目配置时，可查看页面设计和粒子效果，但留言提交、登录与审核功能需在配置完成后工作。
