# 个人履历主页 · 维护与发布

线上地址：https://fridolph.github.io/ 。源码、内容与发布都留在本仓库，与技术博客 `fridolph-blog`、传统智慧研读 `Dao`、在线简历 `my-resume` 相互独立。首页只负责介绍与导流，不复制那些站点的完整内容。

## 维护原则

- **先介绍，后外链。** 顶部是五个页内锚点；站外入口只出现在对应介绍区内，不在导航里直接跳走。
- **内容与展示分离。** 日常改文字、项目、文章、链接只改 `src/data/`；模板只负责渲染与转义。
- **静态、轻量、可访问。** 不引入运行时框架、WebGL、远程字体或 CDN；正文在构建时预渲染，交互只是增强。

## 分支与发布

- `dev` 是默认分支与日常开发分支。推送后由 `.github/workflows/check.yml` 运行 `npm run verify`，不发布站点。
- `main` 是发布分支。合并后由 `.github/workflows/pages.yml` 重新安装依赖、运行同一套验证，再把同一份 `dist/` 发布到 GitHub Pages，并同步到 ECS 的 `/home/fys-pages`。
- 历史 `master` 保留，不参与新流程。

标准节奏：

```sh
git switch dev
git pull --ff-only
npm ci
npm run dev
npm run verify
git add -A
git commit -m "feat: rebuild homepage as a personal dossier"
git push origin dev
```

然后在 GitHub 创建目标为 `main` 的 Pull Request，检查通过后合并；维护者也可以按需在本地把 `dev` 正常合并进 `main` 后直接推送，仍会经过同一个发布工作流。线上设置保持 **Settings → Pages → Build and deployment → Source = GitHub Actions**；域名保持为空，继续使用 `fridolph.github.io`。不要把仓库切回“从分支部署”，否则 Vite 的源文件和入口脚本会被直接当作静态页面，无法正确构建。

### ECS 同步（`/home/fys-pages`）

`pages.yml` 的 `build` 作业通过 `npm run verify` 后，会保存一份包含 `.nojekyll` 的站点制品；`deploy` 发布 GitHub Pages，`deploy-ecs` 用 `rsync -avz --delete` 把同一份 `dist/` 同步到 ECS 的 `/home/fys-pages`。目标目录只应存放本站产物，因为 `--delete` 会清理远端旧文件。脚本同步完成后会再次通过 SSH 校验 `index.html`、`.nojekyll` 与 `assets/` 存在。

在 **Settings → Secrets and variables → Actions → Repository secrets** 配置以下 secret：

| Secret | 必需 | 用途 |
| --- | --- | --- |
| `SERVER_IP` | 是 | ECS 公网 IP 或主机名 |
| `SERVER_USER` | 是 | SSH 登录用户（参考脚本默认 `root`） |
| `SSH_PRIVATE_KEY` | 是 | 可登录 ECS 的未加密私钥全文 |
| `SERVER_PORT` | 否 | SSH 端口，未配置时为 `22` |

Secret 名称与博客的 ECS 工作流保持一致。缺少任意一个必需 secret 时，`build` 作业的 ECS 检查步骤会把缺少的 secret 名称写进 Actions warning，`deploy-ecs` 作业不会执行，Pages 仍正常上线；配置完后重跑该工作流，或再推送一次 `main`，ECS 同步就会生效。不要把私钥提交到仓库或打印进日志。

本地手动部署可运行 `npm run deploy:ecs`（会先构建，再使用 `SERVER_IP`、`SERVER_USER`、`SERVER_PORT`、`SSH_KEY_PATH`，默认值与参考项目的 `deploy-ecs.mjs` 相同；目标目录固定为 `/home/fys-pages`）。首次运行前建议用 `npm run deploy:ecs -- --dry-run` 只校验配置与产物；`--skip-build` 则复用已有 `dist/`。工作流只负责同步文件，不修改 ECS 上的 Nginx 配置；服务器侧需要把站点根目录指向 `/home/fys-pages`。

若发布失败，现有的成功部署会继续提供服务。需要回滚时优先在 `main` 上 `git revert` 对应合并提交并重新发布，不强推覆盖分支历史。

### 独立域名（`fridolph.top` / `www.fridolph.top`）

两个域名的 DNS A 记录都指向 ECS 后，在 Actions 手动运行 `Deploy homepage`，并设置 `setup_home_domains=true`：

- `homepage_hosts=both`（默认）：同时配置根域名和 `www`，签发/扩展覆盖两者的 ECDSA 证书。
- `homepage_hosts=apex-only`：仅根域名的 DNS 就绪时先切根域名；不要把它当作最终状态。`www` 的 A 记录生效后，用 `both` 再跑一次，`certbot --expand` 会把 `www` 加进同一张证书。

对应命令：

```bash
gh workflow run pages.yml --ref main \
  -f setup_home_domains=true -f homepage_hosts=both
```

`scripts/setup-home-domains.sh` 只管理 `/etc/nginx/conf.d/fridolph-top-home.conf` 与证书名 `fridolph.top`，会先检查其他配置是否已占用目标 `server_name`；备份放在 ECS 的 `/root/homepage-domains-backup-<UTC>/`。切换流程为：临时 HTTP 站点 → `certbot certonly --webroot -w /home/fys-pages` → 写入 HTTPS 配置 → 通过回环 `--resolve` 检查 HTTP 301、HTTPS 200、注册页和 `renew --dry-run`。旧 `fridolph.top` 证书的 `authenticator = nginx` 已由脚本改为 webroot；不要回退到旧配置方式。当前 ECS 的 Nginx 未由 systemd 托管，也没有 `/run/nginx.pid`，脚本会查找 `nginx: master process` 主进程并发送 HUP，短暂等待后再做验证。

本流程不入库、也不要求把私钥写进仓库；它复用 `SERVER_IP`、`SERVER_USER`、`SSH_PRIVATE_KEY`、`SERVER_PORT` 这几个仓库 secrets。修改 Nginx 配置前必须确认目标域名已指向 ECS；否则 Let's Encrypt 的 HTTP-01 校验不会通过。

## 修改内容

### 1. Header 与首屏

导航与个人信息位于 `src/data/site.ts`：

```ts
export const navItems: NavItem[] = [
  { id: "projects", label: "个人项目集" },
  { id: "blog", label: "技术博客" },
  { id: "writing", label: "写作研究" },
  { id: "hobbies", label: "兴趣爱好" },
  { id: "about", label: "关于我" },
];
```

- 改栏目名称：只改 `label`。Header 仍只放品牌、这五项和主题切换按钮（手机端另有菜单按钮），不放简历、GitHub 等外部按钮。
- 改顺序：调整数组顺序即可；导航、手机菜单与滚动高亮共用这份数据。
- 改锚点：`id` 必须与 `src/sections/` 中对应 `<section>` 的 `id` 和 `src/data/site.ts` 中的栏目数据保持一致；`projects`、`blog`、`writing`、`hobbies`、`about` 五个 id 是当前页面的结构约定。
- 改品牌字样与菜单结构：模板在 `src/sections/header.ts`；改结构时保留 `data-menu-toggle`、`aria-expanded`、`aria-controls` 等导航脚本钩子，或同步修改 `src/interactions/navigation.ts`。
- 桌面 Header 是一个三列单行 Grid：品牌、居中导航、操作按钮。三块内容都必须保持 `grid-row: 1`；如果漏写，浏览器会把导航自动排到第二行，视觉上就像 Header 突然变高、内容不居中（见 `src/styles/header.css`）。
- 改姓名、头衔、坐标、邮箱、年份、首屏标题、简介与头像：全部在 `src/data/site.ts` 的 `profile`；首屏简介是两句话的数组，分别渲染为两行，方便手机端在句号处换行。头像放 `public/avatar.jpg`（或同步改路径），替换时请注意年龄与清晰度，建议方形 ≥ 640px。
- 首页社交链接在 `primaryLinks`，`index.html` 的 Open Graph、JSON-LD 与分享图需要同步更新。
- 工信部备案号与查询链接在 `src/data/site.ts` 的 `icpRecord`，由页脚统一渲染，新窗口打开；改备案信息时只改这里。

### 2. 个人项目集

`src/data/projects.ts` 是唯一数据源。数组第一项中带 `featured: true` 的项目会渲染成通栏主卡片（当前是 `my-resume`），其余项目两列排布；移动端自动转为单列。`architecture` 只作用于主卡片的 Monorepo 架构蓝图板，颜色随主题 token 切换。

新增或替换项目的步骤：

1. 复制一个完整的项目对象，保持字段齐全：`id`、`index`、`name`、`kind`、`tagline`、`description`、`tags`、`links`。需要主卡视觉时补 `featured: true` 和 `architecture`。
2. `id` 保持唯一；`index` 是展示编号，不参与排序。
3. `links` 每项为 `{ label, href }`；只用 `https://` 链接，没有链接的项目不要写空数组入口。
4. 检查项目简介是否仍然真实：技术栈以仓库当前现状为准，不把计划写成已上线功能。
5. `npm test` 会检查项目数据完整性、外链安全协议与新窗口提示；`npm run verify` 会再检查类型与构建产物。

### 3. 技术博客、写作研究

全部在 `src/data/writing.ts`：

- `blog`：栏目介绍语、写作自述、主题清单与“阅读技术博客” CTA。
- `selectedReadings`：三篇近期文章，包含日期、分类、标题和完整文章 URL。日期是展示字符串，不参与排序；文章更新后直接替换，尽量避免把 stale 的“近期”留在页面上。
- `writing.dao`：Dao 卡片所有文案、标签与入口。
- `writing.columns`：知乎专栏三项，分别保留标题、描述与专栏 URL。不要在首页显示阅读量、关注数这类会过期的数字。
- 大标题中的 `\n` 是**指定断行**，比如 `"在旧典里，\n练习今天的思考。"`。不要为了凑两行随便在词组中间断字；标题样式带有 `text-wrap: balance`，移动端会自然重排。

### 4. 兴趣爱好、关于我

- `src/data/life.ts`：六项兴趣的对象数组（序号、中文名、英文小标、一句描述、`image`、`imageAlt`）。没有造分数、奖项、旅行地名或书目。`image` 留空时显示内置的主题适配占位；后续只需把真实照片上传到 OSS 并填入 HTTPS 地址，模板会自动渲染懒加载图片，加载失败则回到占位，不必改代码。
- 配图建议横图 **1600×1000 / 16:10**，主体在中间，四角不要压关键信息；`object-fit: cover` 会自动裁切。图片是可选字段，`imageAlt` 写给读屏用户。对应样式集中在 `src/styles/sections.css` 的 `.hobby__media` / `.hobby__image` / `.hobby__placeholder`。
- `src/data/about.ts`：个人自述段落、座右铭、经历时间线、教育经历和四组能力地图。
- 经历按时间倒序展示，每条包含 `period`、`role`、`company`、`field`。教育信息与能力地图同理，尽量用可核对的名称与技术栈。
- 写作内容只做反思性描述，不修改 email 等联系信息来源；邮箱在 `src/data/site.ts`，当前是公开在旧简历中的邮箱。若希望减少公开暴露，替换为联系表单或移除邮箱 CTA，并同步 `index.html` 的 JSON-LD。

## 样式与设计 Token

先看 `src/styles/tokens.css`。浅色是默认经典白主题，`:root[data-theme="dark"]` 只覆盖颜色、渐变和阴影，不改布局：

```css
--bg: #f6f8fc;                    /* 浅色页面底色 */
--surface: #ffffff;               /* 卡片 / 浮层白 */
--ink: #17233c;                   /* 主文字，不用纯黑 */
--ink-2: #46546a;                 /* 次要正文 */
--ink-3: #5f6d83;                 /* 12px 注释，仍满足 AA */
--accent: #2f6bf5;                /* 浅色唯一主强调色 */
--gradient-accent: linear-gradient(135deg, #2f63d9, #2150c7 52%, #3448bc);
--title-gradient: linear-gradient(110deg, #245bdc, #1c5fc0 48%, #0e7575);
```

- **只有五档字号**：`--text-slogan: 32px`（仅首屏 slogan 使用）、`--text-title: 22px`、`--text-subtitle: 16px`、`--text-body: 14px`、`--text-caption: 12px`。新增模块时直接引用这些 token，不再引入第 6 档字号。
- `src/styles/base.css`：reset、根字号、排版、焦点、跳过链接与通用容器。
- `src/styles/components.css`：`.tag`（六种语义色：blue / teal / violet / amber / rose / slate，带 5px 色块）与 `.button`（primary / secondary / quiet / icon 四种变体）。模板层通过 `src/components/tag.ts` 的 `Tag` / `TagList` 和 `src/components/button.ts` 的 `Button` / `ExternalButton` / `MailButton` 调用，业务段不要直接拼按钮或标签 HTML。
- `src/styles/header.css`：Header、桌面居中导航、主题切换按钮与基础站内导航样式。
- `src/styles/hero.css`：首屏、名片卡、资料标签与首屏装饰。
- `src/styles/sections.css`：各内容区与卡片；响应式覆盖集中在 `src/styles/responsive.css`。`src/styles/index.css` 只负责按顺序汇总。
- 字体只用本机无衬线 / 等宽栈（Inter / SF Pro Text / 苹方 / 微软雅黑；代码性小字用 SF Mono / Cascadia Code），没有下载字体，也没有渲染阻塞的外部请求。深色下不改变字族或字号，只改 token 驱动的文字与背景色。
- 改主题色只改 `tokens.css` 的两组变量；改完重新核对对比度。当前核对过的关键比值：浅色 `--ink-3` 对 `--bg` 为 4.94，六个 Tag 为 5.53–7.00，白色按钮字对主渐变两端为 5.37–7.50；深色 `--ink-3` 对 `--surface` 为 6.63，`--accent-ink` 对 `--surface` 为 9.97。标题渐变只用于 22px 及以上的粗体大标题，当前色值也满足普通文字的 4.5:1。
- 主题行为在 `src/interactions/theme.ts` + `index.html` 的同步小脚本：先读 `localStorage["fridolph-theme"]`（`light` / `dark`），未保存时跟随 `prefers-color-scheme`；手动选择会保存，并覆盖后续系统变化；存储不可用时静默降级为本次页面有效；同步 `data-theme`、`color-scheme`、`meta[name="theme-color"]` 与按钮文案。`theme-transition` 类只在手动切换且未开启减少动效时临时加上 280ms。
- 改卡片结构或栏目顺序后，至少检查 1440px、820px、390px、320px 四种宽度，浅色与深色两套主题，键盘焦点与减少动效偏好。兴趣爱好在 1440px 为三列、≤780px 为两列、≤600px 为单列，封面始终 16:10。桌面 Header 在 ≤960px 切为品牌 + 主题按钮 + 菜单按钮；菜单面板使用绝对定位并铺满两侧 `--gutter`，需要保留 `justify-self: stretch`，否则作为 grid 子项会被内容宽度收缩。

### 分享封面与 SEO

- `public/og-cover.png` 是 1200×630 的社交分享封面，内容需与首页标题风格一致。换标题或品牌时记得替换它，`index.html` 中的 `og:image`、`og:image:width/height` 与 `twitter:image` 同步保持。
- `index.html` 包含 title、description、canonical、Open Graph、Twitter Card 与 Person JSON-LD。若站点域名、姓名、职位、邮箱、社交链接改变，逐项更新。
- `public/favicon.svg`、`public/robots.txt`、`public/sitemap.xml` 随 `public/` 一起发布。只有在域名或公开页面范围发生变化时修改站点地图。

## 验证与验收

本地完整检查：

```sh
npm ci
npm run verify
npm run preview
```

`npm run verify` 包含：

1. `tsc --noEmit` 类型检查；
2. 11 项 Vitest 单测（栏目顺序、项目数据、外链协议、转义、兴趣爱好配图、备案入口、预渲染入口）；
3. Vite 生产构建；
4. `scripts/prerender.mjs` 把完整页面写回 `dist/index.html`；
5. 复制旧静态资源并生成 `.nojekyll`；
6. `scripts/verify-build.mjs` 检查预渲染标题、栏目锚点、分享图与历史资源。

上线前再按以下清单人工过一遍 `npm run preview`：

- 桌面端 1440×900/1000、移动端 390×844：无横向滚动，无控制台报错。
- 顶部是单行 Header：品牌在左、五项导航在中间、主题切换在右，垂直居中且不换行；手机端切为品牌、主题、菜单。五项顺序为“个人项目集 / 技术博客 / 写作研究 / 兴趣爱好 / 关于我”，点击后进入对应介绍区而不是直接跳站。
- 项目、近期文章、Dao、知乎、在线简历、GitHub 的外链都指向正确目标，站外链接都有新窗口提示。
- 手机菜单：可开、可关；Escape 与点击外部可关闭；Tab 不会跑出菜单；关闭后焦点回到菜单按钮；选中栏目后页面滚动到正确锚点。
- 主题：浅色 / 深色按钮文案与图标正确互换；刷新后记住手动选择；首次访问跟随系统偏好；禁用存储不报错；切换后文字、Tag、Button、卡片、蓝图板、阴影与 `theme-color` 都一致。
- 键盘首个 Tab 能看到“跳到主要内容”，回车后焦点进入 `<main>`；当前导航项有 `aria-current="location"`。
- 启用减少动画偏好后无需滚动触发即可看到全部章节；关闭 JavaScript 后正文依然可读（手机菜单不依赖 JS 才能看到全部正文）。
- 兴趣爱好六张卡片都保持 16:10 图片区：未填图片时显示主题占位；填入 HTTPS 图片（可先用临时数据或浏览器调试）后显示 `object-fit: cover`，叠加的小图标、编号与英文标签在图片上仍清晰，坏链会回到占位。页脚可见“蜀ICP备2026001212号”，点击新窗口打开工信部备案系统。
- 滚动高亮在所有栏目中会随位置切换，最后到“关于我”。
- axe 的 WCAG 2.0 / 2.1 A+AA、2.2 AA 与 best-practice 在 1440 / 390 × 浅色 / 深色四组页面为 0 违规；渐变或半透明背景的对比度项 axe 会标为 incomplete，需按 `tokens.css` 手工复核。图片有 alt，标题只有一个 H1，个人名片与社交链接组不使用嵌套地标。
- 页面外链全部核对目标：GitHub Pages、GitHub 与在线简历返回 200；知乎会向命令行请求返回 403，更新或新增知乎链接时请在登录的真实浏览器中确认栏目存在。

当前仓库只保留了构建前单测与产物校验，不包含浏览器驱动依赖。本轮已用放在 `.research/`（已被 `.gitignore` 忽略）的临时 Playwright / axe 脚本完成 43 项交互检查、90 项 Header / 配图槽 / 备案布局检查和四组无障碍审计；它们不随站点发布。若以后要长期保留浏览器回归，请把上面的验收清单迁入仓库内的 E2E 配置，避免手工项只停留在文档里。

## 历史静态资源

根目录的历史目录（`00other/`、`01htmlcss/` … `16patterns/` 等以两位数字开头的目录，以及 `img/`、`contributors/`、`other/`）和根目录图片仍被旧页面或旧链接引用，**不要为了“整理仓库”直接删除**。`scripts/copy-legacy-assets.mjs` 会把它们按原路径复制到 `dist/`，并写入 `.nojekyll`。

旧版 3D 书架使用的 `public/backgrounds/` 与旧 `src/*.ts` 已经移除；旧 `style.css` 与根目录图片保留并在构建时复制，但新首页不加载它们。旧路径若要清理，先检查其他 GitHub Pages 子站的深链与仓库外引用。

## 内容状态

2026-12-30 核对时：

- 用户明确提供的入口：技术博客 `https://fridolph.github.io/fridolph-blog/`、传统智慧研读 `https://fridolph.github.io/Dao/`。在线简历、GitHub、知乎专栏沿用之前已公开在简历与旧主页中的目标。
- 项目介绍依据当前已有简历/项目资料与公开仓库首页整理：`my-resume` 是主推全栈项目，`web-dev-handbook`、`AI-Journey-Fighting`、`QiGua`、`my-program` 是其余代表项目。
- 工作经历、教育与能力地图来自现有履历内容：2016 年入行，现居成都；当前经历、头衔若已变动，请以 `src/data/about.ts` 与 `site.ts` 为准调整。
- 博客文章标题、日期与链接是 2026-12-30 时点的选定文章，博客独立更新后不需要立刻改这里，但应定期检查是否有更近的文章可替换。
- 兴趣内容为生活化文案，不包含未经用户确认的成绩、地名或数量。

新内容进入首页前，先在对应的独立站点确认它已发布，再更新这里的简介和链接。
