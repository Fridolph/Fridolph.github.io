# Fridolph · 个人履历与创作入口

> 写代码，也读经典。

一个克制、清楚、方便长期维护的个人履历主页。首屏先说明「我是谁」，五个栏目先给介绍，再由明确的外链前往对应的独立站点。原来的 3D 书架 Demo 已重构为内容驱动的静态站点，支持经典白与深色双主题。

[在线访问](https://fridolph.github.io/) · [技术博客](https://fridolph.github.io/fridolph-blog/) · [传统智慧研读](https://fridolph.github.io/Dao/) · [在线简历](https://resume.fridolph.top/)

<p align="center">
  <img src="docs/preview-desktop.jpg" alt="浅色主题桌面端首屏：蓝白渐变背景、左侧个人介绍与右侧名片卡" width="76%" />
  <img src="docs/preview-mobile.jpg" alt="浅色主题手机端首屏：单列介绍与名片卡" width="20%" />
</p>
<p align="center">
  <img src="docs/preview-dark.jpg" alt="深色主题桌面端首屏：深海军蓝背景、适配深色的文字与卡片" width="76%" />
  <img src="docs/preview-mobile-dark.jpg" alt="深色主题手机端首屏" width="20%" />
</p>

## 页面结构

顶部只保留品牌与五个栏目，顺序固定为：**个人项目集 → 技术博客 → 写作研究 → 兴趣爱好 → 关于我**。导航是页内锚点，不会把访客直接送出站外。

| 栏目 | 首页里回答的问题 | 进一步前往 |
| --- | --- | --- |
| 个人项目集 | 在做什么、解决了什么问题、技术栈是什么 | 在线简历、项目 Demo、GitHub 源码 |
| 技术博客 | 写作主题、表达方式与近期文章 | [霪霖笙箫](https://fridolph.github.io/fridolph-blog/) 与选中文章 |
| 写作研究 | 为什么读经典、研究什么、在哪里写 | [Dao · 传统智慧研读](https://fridolph.github.io/Dao/)、[知乎专栏](https://www.zhihu.com/people/fridolph/columns) |
| 兴趣爱好 | 工作之外的日常与性格侧面 | 站内阅读；每项预留一张可替换为 OSS 链接的 16:10 配图 |
| 关于我 | 个人自述、经历时间线、能力地图、联系方式 | [在线简历](https://resume.fridolph.top/)、GitHub、知乎 |

设计以经典白的蓝白渐变为主：白色浮层、柔和阴影、低饱和的彩色 Tag 与统一的圆角 Button。深色主题切换为深海军蓝与同色系渐变，文字、标签、卡片和阴影都使用独立 token，不是简单反色。全站文字只有 **32 / 22 / 16 / 14 / 12** 五档字号——首屏 slogan 是唯一的 32px 标题，其他标题保持 22px 或以下，引导小字用 12px。首屏右侧是一张个人名片卡，主项目附带一张可视化的 Monorepo 架构蓝图。桌面端有阅读节奏，手机端保持单列、可触摸且不丢内容。

- 右上角主题开关支持浅色 / 深色切换；`index.html` 中的首屏前小脚本会先读 `localStorage`，没有保存过时跟随系统偏好，避免首屏闪白；手动选择会持久化，并同步浏览器 `theme-color`。
- 所有文字标签通过 `Tag` 小组件渲染（自带色块、语义色与边框）；所有站内、站外和邮件入口通过 `Button` 组件渲染（箭头、外链标注、新窗口契约一致）。
- 中文标题按语义断行；项目、文章、外链均来自本地数据，不在访问时请求 GitHub API。六项兴趣爱好默认展示主题适配的插画占位，填入图片地址后自动切换为实拍封面，加载失败会退回占位。
- 项目与文章卡片是**先介绍、后外链**；所有站外链接新窗口打开，并带 `rel="noopener noreferrer"` 与读屏提示。
- 手机菜单支持 `Escape` 关闭、点击外部关闭、焦点陷阱与关闭后焦点返回；滚动时高亮当前栏目。
- 支持 `prefers-reduced-motion`、跳到主内容的快捷链接与可见焦点样式。axe 自动审计为 0 违规（4 组视口 / 主题），其余渐变与半透明表面按颜色 token 手动核对 AA 对比度。
- 不使用运行时 WebGL、框架、远程字体或 CDN；头像与字体栈均在本地。

## 技术栈与工程结构

**Vite 8 + TypeScript + 原生 DOM 模板 + CSS + Vitest**。运行时不依赖前端框架，构建期用 Vite 的 `ssrLoadModule` 预渲染首页 HTML，所以正文、栏目和链接在 JavaScript 执行前就已经在文档中，方便搜索收录与无脚本阅读。

```text
src/
├── components/      Button 与 Tag 小组件
├── data/            所有可编辑内容：导航与个人资料、项目、写作、生活、经历
├── sections/        栏目模板：页头、首屏、项目、博客、写作、兴趣、关于、联系、页脚
├── interactions/    主题切换、滚动高亮、手机菜单、渐显与兴趣爱好配图兜底
├── lib/             HTML 转义、外链/标签小组件
├── styles/          tokens / base / components / header / hero / sections / responsive
├── main.ts         挂载页面并启动交互
└── types.ts        内容模型
scripts/
├── prerender.mjs          构建后把页面渲染进 dist/index.html
├── copy-legacy-assets.mjs 复制旧 Demo 依赖的历史静态资源
└── verify-build.mjs       检查 dist 关键文件、语义内容与分享图
tests/content.test.ts      内容、导航顺序、链接与模板的 11 项单测
```

## 本地开发

需要 Node.js ≥ 22.12。

```sh
npm ci
npm run dev       # 本地开发：http://127.0.0.1:5173
npm run verify    # 类型检查 → 11 项单测 → 构建 → 预渲染 → 产物检查
npm run preview   # 预览 dist/
```

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | Vite 开发服务器 |
| `npm run check` | `tsc --noEmit` 类型检查 |
| `npm test` | 运行 Vitest 单测 |
| `npm run build` | 检查、构建、预渲染、复制历史资源、校验产物 |
| `npm run verify` | 在构建前额外跑测试；CI 与发布使用此命令 |
| `npm run preview` | 本地预览构建产物 |

## 如何修改内容

日常更新只需要改 `src/data/`，不用碰模板与样式。

| 想改什么 | 文件 | 说明 |
| --- | --- | --- |
| 导航名称、顺序，姓名、头衔、首屏文案、主入口链接 | `src/data/site.ts` | `navItems` 控制五个栏目顺序；`profile` 控制首屏与头像。主题按钮与菜单按钮位于 `src/sections/header.ts`，改结构时保留 `data-theme-toggle`、`data-menu-toggle` 等脚本钩子 |
| 项目卡片与架构板 | `src/data/projects.ts` | 第一个带 `featured: true` 的项目展示为通栏主项目；支持 `architecture` 数组。`index` 为展示编号 |
| 技术博客、近期文章、Dao、知乎专栏 | `src/data/writing.ts` | `blog` 是博客介绍与 CTA，`selectedReadings` 是文章列表，`writing` 是传统智慧与知乎部分 |
| 兴趣爱好 | `src/data/life.ts` | 每项的 `index`、中文名、英文小标与一句描述；可选 `image`（OSS 图片 URL）与 `imageAlt` |
| 个人经历、能力、教育 | `src/data/about.ts` | 经历按时间倒序；能力按组维护 |
| 双主题颜色、阴影、字体、五档字号与间距 | `src/styles/tokens.css` | `:root` 是浅色，`:root[data-theme="dark"]` 覆盖深色值；日常换色只改 token，不再改模板 |
| 按钮、标签、布局与断点 | `src/styles/components.css`、`src/styles/sections.css`、`src/styles/responsive.css` | Tag 的六种语义色与 Button 的四种变体都在组件样式里；改布局再改 sections |
| 分享封面、浏览器图标、页面标题与 SEO | `public/og-cover.png`、`public/favicon.svg`、`index.html` | 分享图为 1200 × 630；`index.html` 同时含 Open Graph、Twitter Card 与 Person 结构化数据 |

新增项目的最小数据结构：

```ts
{
  id: "my-project",
  index: "06",
  name: "my-project",
  kind: "项目类型 / 标签",
  tagline: "一句话说清楚它是什么。",
  description: "两三句话说明问题、做法与结果。",
  tags: ["TypeScript", "Node.js"],
  links: [{ label: "访问项目", href: "https://example.com/" }],
}
```

栏目大标题支持用 `\n` 指定语义断行，避免中文词组被自动拆开。站外链接统一写成 `{ label, href }`，由模板新窗口打开并补充读屏提示。所有文案在模板边界经过 HTML 转义。

### 站外入口

| 入口 | 地址 |
| --- | --- |
| 技术博客「霪霖笙箫」 | https://fridolph.github.io/fridolph-blog/ |
| 传统智慧研读 Dao | https://fridolph.github.io/Dao/ |
| 在线简历 | https://resume.fridolph.top/ |
| GitHub | https://github.com/Fridolph |
| 知乎专栏 | https://www.zhihu.com/people/fridolph/columns |

### 兴趣爱好配图

六项兴趣共用同一套卡片模板：上面是固定 **16:10** 的封面区，下面是名称与描述。没有填写图片时展示带主题色的插画占位；在 `src/data/life.ts` 填好 `image` 后，占位让位给 `<img>` 并裁切填充封面。示例：

<p align="center">
  <img src="docs/preview-hobbies.jpg" alt="兴趣爱好栏目：六张 16:10 卡片，当前显示主题适配的插画占位" width="90%" />
</p>

```ts
{
  index: "01",
  name: "羽毛球",
  english: "BADMINTON",
  description: "跑动，挥拍，在来回之间把注意力交还给身体。",
  image: "https://your-bucket.oss-cn-chengdu.aliyuncs.com/hobbies/badminton.webp",
  imageAlt: "周末在球馆里挥拍的瞬间",
}
```

- 建议准备 **1600×1000 左右的横图**，主体放在画面中间；`object-fit: cover` 会在窄屏上保留中心内容，其他比例会被裁切。
- `image` 留空即用占位，支持任意 HTTPS 地址，不需要改模板或 CSS。图片在可视区域附近才懒加载，失败时自动回到占位，内容不会突然撑高布局。
- `imageAlt` 是读图文字；装饰性画面可留空，人像与真实活动建议写清“谁在做什么”。
- 封面上的小图标、序号与英文标签都叠在图片上，选图时优先用中部干净、光线均匀的照片，避免复杂纹理压住文字。

页脚备案信息在 `src/data/site.ts` 的 `icpRecord`；修改备案号或工信部链接只需改这一处，页脚模板与单测会自动跟随。

## 验证记录

本轮「经典白 + 深色主题」改版后做过以下检查：

- `npm run verify`：类型检查通过，11 项单测通过，构建、预渲染与产物校验通过。
- 用 Playwright 驱动本机 Chrome 完成 **43 项交互检查**：双主题切换 / 记忆 / 跟随系统 / `theme-color`，五个页内锚点的吸顶偏移与滚动高亮，博客和 Dao 外链，新窗口安全属性，手机菜单（铺满留白宽度、锁滚动、焦点陷阱、Escape / 点击外部 / 选栏目关闭后恢复焦点），以及手机端栏目定位。全部通过，无未捕获异常。
- 本轮 Header、兴趣爱好与页脚备案改动另跑 **90 项布局 / 内容检查**（1440×1000、1024×800、820×1100、390×844、320×700 五种视口 × 浅色 / 深色）：桌面三项 Header 内容同一行、导航水平居中、两侧留白稳定，手机端正确收起；六张兴趣卡片均无横向溢出、封面严格 16:10 且铺满卡片宽度，默认占位与叠加标签完整；备案号与工信部外链可见可读。全部通过。
- 在 1440×1000、1024×800、820×1100、390×844、320×700 五种视口检查：无横向溢出、无控制台 / 资源错误、所有栏目锚点可到达、滚动后内容可见。1440 桌面与 390 手机的主题切换后布局稳定。
- 用 axe-core 4.10.2 按 WCAG 2.0 / 2.1 A+AA、WCAG 2.2 AA 与 best-practice 审计 1440 / 390 × 浅色 / 深色四组页面：**0 违规、44 项通过**。渐变和半透明层上的文字由 axe 标为需人工检查，已按 token 逐项计算：正文、次要文字、彩色 Tag、深色浅色按钮文字与渐变标题均达 AA。
- 另在禁用 JavaScript 的浏览器中确认 6 个主章节、标题与外链仍可读（导航与菜单是增强，不依赖 JS 生成正文）。
- 页面共有 21 个唯一站外地址：GitHub Pages / GitHub / 在线简历地址沿用已核对的目标；知乎地址可能被反爬策略返回 403，保留旧履历中已经公开的专栏目标，更新知乎链接时请在真实浏览器中再确认；工信部备案链接指向 `https://beian.miit.gov.cn/`。
- 键盘与辅助技术：首个 Tab 出现“跳到主要内容”并可用；手机菜单有可读名称、`aria-expanded`/`aria-controls`、焦点陷阱、Escape 关闭与焦点归还；减少动效模式直接展示全部内容。
- 另手动检查了语义标题层级、图片替代文本、新窗口提示与按钮名称；个人名片与社交链接组使用 `role="group"`，避免在 section 地标内嵌套 complementary 地标。

本轮浏览器回归脚本放在被 `.gitignore` 忽略的 `.research/`，不随站点发布；维护时可按上面的验收项复跑，或把它们迁入自己的 E2E 工具。

## 历史资源与发布

新首页只以根目录 `index.html` 为入口。旧 Demo 中用于各独立页面的历史目录与图片（例如 `02js/`、`img/`、`contributors/`）仍留在仓库，并由 `scripts/copy-legacy-assets.mjs` 按原路径复制到 `dist/`，避免旧链接失效；它们不参与新首页的渲染，旧版 `style.css` 亦不再被首页引用。

日常在 `dev` 开发，PR 合并到 `main` 后由 GitHub Actions 发布 Pages，并同步一份静态镜像到 ECS 的 `/home/fys-pages`；`dev` 与 PR 只跑 `npm run verify`。详细的分支、发布、内容校对和回滚步骤见 [维护说明](docs/maintenance.md)。

ECS 同步使用仓库的 Actions secrets：`SERVER_IP`、`SERVER_USER`、`SSH_PRIVATE_KEY`（必需），`SERVER_PORT`（可选，默认 `22`）。缺少必需 secret 时，`deploy-ecs` 作业会被跳过并在运行日志里给出 warning，GitHub Pages 照常发布；配好 secret 后，之后每次推送 `main` 都会自动同步 `/home/fys-pages`。如需先在本机手动部署，可运行 `npm run deploy:ecs`（先构建再 `rsync --delete`）；加 `-- --dry-run` 只校验配置和构建产物，加 `-- --skip-build` 复用已有 `dist/`。该脚本只同步文件，ECS 上由 Nginx 等服务器配置把站点根目录指向 `/home/fys-pages`。

### 独立域名（ECS Nginx）

`fridolph.top` / `www.fridolph.top` 由 ECS 上独立的 `/etc/nginx/conf.d/fridolph-top-home.conf` 直接提供 `/home/fys-pages`，与 GitHub Pages 发布及 `blog`、`resume` 等站点互不改写。DNS 的 A 记录指向 ECS 后，在 Actions 手动运行 **Deploy homepage** 并设置 `setup_home_domains=true`：`homepage_hosts=both`（默认）接管根域名和 `www`；若 `www` 尚未就绪，可先用 `homepage_hosts=apex-only`，等其 A 记录生效后再用 `both` 补齐。工作流会预检所选项、备份配置、用 `certbot` webroot 签发/扩展 ECDSA 证书，并检查 HTTP→HTTPS、HTTPS 页面和 `renew --dry-run`。ECS 的 Nginx 当前未由 systemd 托管，脚本会向运行中的 master 进程发送 HUP 重载。
