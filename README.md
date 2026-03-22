# Sign Language Studio - Free Fullstack Deploy

这个文件夹保留的是完整全栈版，适合免费部署到 `Vercel + Neon`。

## 目录用途
- 保留登录、进度保存、练习结果写入、推荐下一课
- 适合继续作为正式作品版迭代
- 免费方案推荐：Vercel Hobby + Neon Free

## 本地运行
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

## 环境变量
参考同目录下的 `.env.example`，至少配置：
- `DATABASE_URL`
- `AUTH_SECRET`

如果要启用邮箱 Magic Link，再额外配置：
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`

## 免费部署步骤
1. 把这个文件夹单独作为一个 GitHub 仓库，或者把它内容放到仓库根目录。
2. 在 Neon 创建一个免费 PostgreSQL 数据库。
3. 把 `DATABASE_URL` 配到 Vercel。
4. 在 Vercel 配置 `AUTH_SECRET`。
5. 首次初始化数据库：
```bash
npx prisma db push
npm run db:seed
```
6. 在 Vercel 重新部署。

## 说明
- 不配置 SMTP 时，项目会自动回退到演示登录模式。
- 这是最适合“免费上线且保留完整功能”的版本。
- 如果你准备发布到 GitHub，再接 Vercel，请看 `PUBLISH-TO-GITHUB.md`。