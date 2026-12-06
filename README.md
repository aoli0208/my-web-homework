# 个人介绍网站

一个面向**求职**的计算机专业应届生个人介绍网站，使用纯 HTML + CSS + JavaScript 实现，无框架、无构建步骤，可直接部署到任意静态服务器。

> 本项目为课程作业，允许使用 AI 辅助完成。所有项目文档均使用 Markdown 撰写。

## 目录结构

```
.
├── index.html          # 网站主页面（所有展示内容都在这里）
├── css/
│   └── style.css       # 样式文件（简洁专业风格，响应式）
├── js/
│   └── main.js         # 少量交互（导航高亮、平滑滚动、移动端菜单等）
├── docs/               # 项目文档（全部 Markdown）
│   ├── planning.md     # 网站内容规划与板块说明
│   ├── content.md      # 网站内容源清单（占位信息，用于替换）
│   ├── deployment.md   # 云服务器部署指南
│   └── git-history.md  # Git 提交过程记录
├── deploy/             # 部署相关文件
│   ├── deploy.sh       # 服务器一键部署脚本
│   └── nginx.conf      # Nginx 站点配置示例
├── .gitignore
└── README.md           # 本文件
```

## 网站包含板块

- 顶部导航（响应式，移动端折叠菜单）
- 首屏 Hero（姓名、身份、求职意向、快捷入口）
- 关于我（自我介绍 + 求职意向 + 关键数字）
- 教育背景（学校、专业、时间线）
- 专业技能（分类 + 熟练度可视化）
- 项目经历（项目卡片 + 技术栈标签）
- 课程（按类别分组展示）
- 证书与培训
- 实习 / 校园经历（补充板块）
- 荣誉奖项（补充板块）
- 联系方式

## 本地预览

直接用浏览器打开 `index.html` 即可。

如果想用本地服务器预览（推荐，更接近真实部署效果）：

```bash
# Python 3
python -m http.server 8080
```

然后访问 <http://localhost:8080>。

## 如何替换成你自己的信息

1. 打开 `docs/content.md`，把占位内容替换成你的真实信息。
2. 对照着修改 `index.html` 中对应板块的文字（搜索占位文字即可定位）。
3. **只改文字，不要改 CSS 类名**，样式就不会坏。
4. 上传头像到 `images/avatar.jpg`，上传简历到 `resume.pdf`。

## 部署到云服务器

详见 [`docs/deployment.md`](docs/deployment.md)。简单说就是：买服务器 → 装 Nginx → 上传文件 → 配置站点 → 公网访问。

## Git 提交记录

本项目按教学式节奏拆分为多个有意义的提交，完整过程记录在 [`docs/git-history.md`](docs/git-history.md)。

## 技术栈

- HTML5
- CSS3（Flexbox / Grid / 响应式）
- JavaScript（原生，无依赖）
- Nginx（服务器部署）
