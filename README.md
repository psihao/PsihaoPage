# Sihao Peng 个人网站

纯静态网站，不需要任何构建工具。**内容和页面代码是分开的：以后更新网站，基本只需要改 `content.js`。**

```
website/
├── content.js     ★ 所有内容：项目、经历、教育、证书、奖项、专利、技能、联系方式
├── index.html     页面代码：样式、首页/详情页的生成、交互演示、3D 查看器（一般不用动）
├── resume.pdf     （可选）简历 PDF。上传后在 content.js 里把 resume 改成 "resume.pdf"，网站上就会出现下载按钮
├── media/         照片、视频，建议每个条目一个子文件夹，如 media/maglev/
├── models/        SolidWorks 导出的 STL 文件
└── README.md      本说明
```

网站结构：首页按板块列出卡片或列表，点任何一条进入它的详情页（链接形如 `index.html#maglev`）。

## 一、改内容（最常用）

用文本编辑器打开 `content.js`（推荐免费的 [VS Code](https://code.visualstudio.com/)），文件开头的注释写明了每个字段的含义。每个条目长这样：

```js
{
  id: "maglev",                       // 唯一短名，会成为链接 #maglev
  title: "Electrodynamic suspension maglev train",
  date: "Sep – Dec 2025",
  summary: "卡片上显示的一两句话",
  cover: "media/maglev/cover.jpg",    // 卡片封面，可省略（会用第一张照片，或显示字母占位）
  tags: ["MATLAB", "Eddy currents"],
  body: ["详情页的段落一", "段落二"],
  highlights: ["要点一", "要点二"],
  media: [
    {type: "image", src: "media/maglev/setup.jpg", caption: "实验装置"},
    {type: "video", src: "media/maglev/test.mp4", caption: "测试视频"},
    {type: "bilibili", id: "BV1xxxxxxx", caption: "B站视频"},
    {type: "youtube", id: "xxxxxxxxxxx"},
    {type: "model", src: "models/maglev.stl", caption: "3D 模型"},
    {type: "pdf", src: "media/maglev/report.pdf", caption: "项目报告"}
  ],
  demo: "maglev"                      // 内置交互演示：maglev / coaster / vision / quantum
}
```

- **加一个项目/经历/证书/奖项**：在对应列表（`projects`、`experience`、`education`、`certifications`、`honors`、`patents`）里复制一个 `{ … },`，改内容。列表里的顺序就是网站上的顺序。
- **加照片或视频**：把文件放进 `media/条目id/`，然后在该条目的 `media` 里加一行。照片建议先压缩到宽 2000 像素以内；视频超过 50 MB 时，建议传到 B 站或 YouTube 再填 id。
- **正在进行的经历**：加 `current: true`，列表里会出现橙色圆点。
- **上线前**：把文件顶部的 `showPlaceholders: true` 改成 `false`，就会隐藏“还没有照片”的提示框。
- **注意格式**：文字用英文双引号包起来，每个条目之间用逗号隔开。改完刷新页面，如果整页变空白，多半是少了逗号或引号。在浏览器按 F12 打开 Console，会提示是哪一行出错。

**换简历**：用新的 PDF 覆盖 `resume.pdf`，文件名保持不变。

## 二、加 SolidWorks 3D 模型（可拖动旋转）

网站用 [three.js](https://threejs.org/) 在浏览器里渲染 STL 文件，访客可以拖动旋转、滚轮缩放。

1. 在 SolidWorks 里打开零件或装配体，**File → Save As → STL (*.stl)**。点 Options，选 Binary，分辨率选 Coarse 或 Fine 都可以。**文件尽量控制在 10 MB 以内**，太大网页加载会慢（装配体可以先隐藏螺丝等小零件）。
2. 把文件放进 `models/` 文件夹，例如 `models/cansat.stl`。
3. 在 `content.js` 里对应条目的 `media` 加一行 `{type: "model", src: "models/cansat.stl", caption: "…"}`，可加 `color: "#9aa7b4"` 改显示颜色。

CanSat 和视觉小车两项已经写好，只要放入 `models/cansat.stl`、`models/vehicle.stl`，就会自动替换现在的占位模型（左下角会从 “placeholder geometry” 变成 “SolidWorks export”）。

- STL 没有颜色，`color` 决定显示颜色。
- 如果想保留颜色和材质，可以在 SolidWorks 里导出 glTF/GLB（需要插件或先导出到 Blender 再转），那需要换成 GLTFLoader，到时候可以让 Claude 帮你改。

**本地预览**：双击 `index.html` 就能看大部分内容，但浏览器出于安全限制读不到 `models/` 里的 STL。在 `website` 文件夹里打开终端运行 `python3 -m http.server`，再访问 http://localhost:8000 即可。

## 三、加新的交互演示

每个演示都是 `index.html` 里的一个模块（搜索 `DEMOS.maglev`、`DEMOS.coaster` 等），网页模板在 `TPL` 里。结构都是：读取滑块数值 → 计算 → 用 `<canvas>` 画出来。想加新的，可以复制一个模块照着改，或者把你的 MATLAB/Python 代码交给 Claude 翻译成网页版。

## 四、要学什么

按需要的程度排序：

1. **看懂 content.js 的格式**（半小时）：就是 JavaScript 的对象和列表，照着已有条目改就行。日常更新只需要这个。
2. **HTML 基础**（1 天）：标签、段落、链接。想在 body 里加粗、加链接时用得到。推荐 [MDN HTML 入门](https://developer.mozilla.org/zh-CN/docs/Learn/HTML)。
3. **Git + GitHub**（半天）：保存版本、上传网站。推荐 [GitHub Desktop](https://desktop.github.com/)，不用命令行。
4. **CSS 基础**（1–2 天）：想改颜色、字体、排版时需要。颜色都定义在文件顶部的 `:root { --accent: … }` 里，改一处全站生效。
5. **JavaScript + Canvas**（几周，按兴趣）：想自己写新的交互演示时需要。你会 Python 和 C++，上手会很快。推荐 [javascript.info](https://zh.javascript.info/)。
6. **three.js**（可选）：做更复杂的 3D 展示时需要。

## 五、上线与更新（GitHub Pages）

网站仓库：https://github.com/psihao/PsihaoPage
网址：https://psihao.github.io/PsihaoPage/

**以后更新**：在 GitHub 网页上打开 `content.js`，点右上角的铅笔图标编辑，改完点 “Commit changes”。一两分钟后网站会自动更新。
上传照片：进入 `media/` 文件夹，点 “Add file → Upload files”，把文件拖进去，再在 `content.js` 里引用。

想要更短的网址 `https://psihao.github.io`：把仓库改名为 `psihao.github.io`（Settings → General → Repository name）。
想用自己的域名（如 `sihaopeng.com`）：买域名后在 Settings → Pages → Custom domain 填入，并按提示设置 DNS。
