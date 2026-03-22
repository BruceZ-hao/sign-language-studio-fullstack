# Fullstack Publish to GitHub

这个版本适合发布为独立仓库，然后接入 `Vercel + Neon` 完成免费全栈部署。

## 方式一：把当前文件夹作为独立仓库

在这个文件夹里执行：

```bash
git init
git branch -M main
git add .
git commit -m "feat: initial sign language studio fullstack"
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

适用场景：
- 你准备把这个版本单独维护
- 你想直接把它连到 Vercel

## 方式二：复制到已有仓库根目录

如果你已经有一个目标仓库，不建议在 `versions/01-vercel-neon-fullstack` 里面再套一层 `.git`。

你可以：
1. 新建一个空仓库目录
2. 把当前文件夹里的全部内容复制到那个仓库根目录
3. 再执行标准提交命令

```bash
git init
git branch -M main
git add .
git commit -m "feat: import sign language studio fullstack"
git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
git push -u origin main
```

## 免费部署到 Vercel + Neon

### 1. 创建免费数据库

在 [Neon](https://neon.tech/) 创建一个免费 PostgreSQL 数据库，然后拿到 `DATABASE_URL`。

### 2. 配置环境变量

参考同目录下的 `.env.example`，至少需要：

- `DATABASE_URL`
- `AUTH_SECRET`

如果你要启用邮箱 Magic Link，再补：

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`

### 3. 在 Vercel 导入仓库

1. 打开 [Vercel](https://vercel.com/)
2. 选择 `Add New Project`
3. 导入你的 GitHub 仓库
4. 在项目环境变量里填入上面的配置
5. 完成首次部署

### 4. 初始化数据库

第一次部署后，在本地或 CI 执行：

```bash
npx prisma db push
npm run db:seed
```

如果你是本地执行，记得使用生产环境的 `DATABASE_URL`。

### 5. 重新部署

数据库准备好以后，在 Vercel 重新触发一次部署。

## 本地发布前检查

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run typecheck
npm test
npm run build
```

## 发布结果预期

- 游客可以浏览课程与练习页
- 登录用户可以保存学习进度
- `PracticeSession` 和 `PracticeResult` 能正常写入
- 学习中心会根据练习结果更新推荐内容

## 说明

- 如果暂时不接 SMTP，项目会回退到演示登录模式
- 这个版本更适合作为“正式产品仓库”