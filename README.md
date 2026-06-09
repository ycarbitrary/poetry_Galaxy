# Poetry Galaxy 诗歌星河

一个以 3D 星河为视觉载体的诗歌知识宇宙。项目将诗歌节点、朝代、主题、意象与关系线组合成可交互的知识图谱，帮助用户在搜索、筛选和漫游中探索古诗词之间的联系。

![Poetry Galaxy 诗歌星河预览](./docs/poetry-galaxy-preview.png)

## 功能亮点

- 3D 诗歌星球：以星点和关系线展示诗歌节点之间的知识连接。
- 搜索与筛选：支持按诗名、作者、朝代、主题、意象快速定位诗歌。
- 详情面板：展示诗歌原文、主题、意象与 AI 解读。
- 关系图谱：可查看选中诗歌与其他诗歌之间的关联。
- 随机漫游：在诗歌星河中自动切换焦点，发现新的诗词线索。

## 技术栈

- Vue 3
- TypeScript
- Vite
- Three.js
- ECharts
- Lucide Vue

## 本地运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

构建产物会生成到 `dist/` 目录。

## GitHub 图片预览说明

README 中的预览图使用仓库内相对路径：

```md
![Poetry Galaxy 诗歌星河预览](./docs/poetry-galaxy-preview.png)
```

上传到 GitHub 时，请保留 `docs/poetry-galaxy-preview.png`，这样 GitHub 就可以直接在 README 中预览图片。
