<div align="center">

# 🚀 DocConvert Pro

**全能型文档转换与处理工具**

[![npm version](https://img.shields.io/npm/v/docconvert-pro.svg)](https://www.npmjs.com/package/docconvert-pro)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)](https://nodejs.org/)

[简体中文](#简体中文) | [繁體中文](#繁體中文) | [English](#english)

</div>

---

## 简体中文

### 🎉 项目介绍

DocConvert Pro 是一款功能强大的全能型文档转换与处理工具，旨在解决开发者和日常用户在文档处理中的各种痛点。与市面上单一功能的转换工具不同，DocConvert Pro 提供了**一站式文档处理解决方案**。

**灵感来源**：在观察到微软 markitdown 项目的巨大成功后（133K+ stars），我们发现开发者对高质量文档转换工具有着强烈需求。但 markitdown 仅支持 Office 转 Markdown，我们决定打造一款支持**更多格式、更强功能**的文档处理工具。

**自研差异化亮点**：
- ✅ **多格式互转** - 不仅限于 Office 转 Markdown，还支持 PDF、图片、HTML、JSON 等 20+ 种格式互转
- ✅ **批量处理能力** - 支持文件夹级别的批量转换，大幅提升工作效率
- ✅ **智能 OCR 识别** - 集成 Tesseract.js，支持图片文字识别和多语言 OCR
- ✅ **元数据提取** - 自动提取文档作者、页数、创建时间等元数据
- ✅ **插件化架构** - 易于扩展，支持自定义转换器插件

### ✨ 核心特性

| 特性 | 描述 | 状态 |
|------|------|------|
| 📄 **DOCX 转换** | Word 文档转 Markdown、HTML、纯文本 | ✅ 已支持 |
| 📑 **PDF 处理** | PDF 转文本、HTML、JSON，保留元数据 | ✅ 已支持 |
| 📊 **Excel 转换** | 表格转 CSV、JSON、Markdown、YAML | ✅ 已支持 |
| 🖼️ **图片 OCR** | 图片文字识别，支持多语言 | ✅ 已支持 |
| 🔄 **批量处理** | 并发批量转换，支持递归目录 | ✅ 已支持 |
| 🎯 **智能识别** | 自动识别文件格式，智能选择转换器 | ✅ 已支持 |
| 📦 **CLI 工具** | 命令行接口，支持交互式向导 | ✅ 已支持 |
| 🔌 **API 接口** | 程序化调用，易于集成 | ✅ 已支持 |

### 🚀 快速开始

#### 环境要求

- **Node.js** >= 16.0.0
- **npm** 或 **yarn**

#### 安装

```bash
# 全局安装
npm install -g docconvert-pro

# 或使用 yarn
yarn global add docconvert-pro

# 本地安装
npm install docconvert-pro
```

#### 基本使用

```bash
# 单文件转换
docconvert convert document.docx -f markdown -o ./output

# 批量转换
docconvert batch ./documents -f html -o ./output -r

# 启用 OCR 转换图片
docconvert convert image.png -f txt --ocr --ocr-lang chi_sim+eng

# 交互式向导
docconvert wizard
```

#### 程序化 API

```typescript
import { convertFile, convertBatch } from 'docconvert-pro';

// 单文件转换
const result = await convertFile('document.docx', {
  format: 'markdown',
  outputDir: './output',
  extractImages: true,
});

// 批量转换
const batchResult = await convertBatch(
  ['file1.docx', 'file2.pdf'],
  { format: 'html', concurrency: 3 }
);
```

### 📖 详细使用指南

#### 支持的格式

**输入格式**：
- 文档：DOCX, DOC, PDF, PPTX, PPT
- 表格：XLSX, XLS, CSV
- 网页：HTML, HTM, MD, MARKDOWN
- 数据：JSON, YAML, YML, TXT
- 图片：PNG, JPG, JPEG, GIF, BMP, WEBP

**输出格式**：
- 文档：Markdown, HTML, PDF, TXT, DOCX
- 数据：JSON, CSV, YAML
- 图片：PNG, JPG

#### CLI 命令详解

```bash
# 转换命令
docconvert convert <input> [options]
  -f, --format <format>      输出格式（必需）
  -o, --output <path>        输出目录
  -n, --name <name>          输出文件名
  --extract-images           提取图片
  --image-dir <dir>          图片输出目录
  --ocr                      启用 OCR
  --ocr-lang <lang>          OCR 语言

# 批量转换
docconvert batch <input> [options]
  -f, --format <format>      输出格式（必需）
  -o, --output <path>        输出目录
  -r, --recursive            递归处理
  -c, --concurrency <num>    并发数（默认: 3）
  --filter <extensions>      文件过滤器

# 其他命令
docconvert formats           列出支持的格式
docconvert check <in> <out>  检查转换支持
docconvert wizard            交互式向导
```

### 💡 设计思路与迭代规划

#### 技术选型原因

- **TypeScript**：提供类型安全，提升开发体验
- **Mammoth**：DOCX 转 Markdown 的最佳库，保留格式
- **PDF-Parse**：轻量级 PDF 文本提取
- **XLSX**：功能强大的 Excel 处理库
- **Tesseract.js**：纯 JavaScript OCR 引擎，无需额外依赖
- **Sharp**：高性能图片处理

#### 后续迭代计划

- [ ] **v1.1.0** - 添加 PPT/PPTX 支持
- [ ] **v1.2.0** - 添加 PDF 生成能力
- [ ] **v1.3.0** - 云端转换服务集成
- [ ] **v2.0.0** - GUI 图形界面版本

### 📦 打包与部署

```bash
# 安装依赖
npm install

# 构建
npm run build

# 运行测试
npm test

# 本地测试
npm link
docconvert --help

# 发布到 npm
npm publish
```

### 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: 添加某个特性'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 📄 开源协议

本项目基于 [MIT](LICENSE) 协议开源。

---

## 繁體中文

### 🎉 專案介紹

DocConvert Pro 是一款功能強大的全能型文件轉換與處理工具，旨在解決開發者和日常使用者在文件處理中的各種痛點。

**自研差異化亮點**：
- ✅ **多格式互轉** - 支援 20+ 種格式互轉
- ✅ **批次處理能力** - 支援資料夾層級的批次轉換
- ✅ **智慧 OCR 識別** - 整合 Tesseract.js，支援圖片文字識別
- ✅ **詮釋資料提取** - 自動提取文件作者、頁數等資訊
- ✅ **外掛化架構** - 易於擴充，支援自定義轉換器外掛

### ✨ 核心特性

| 特性 | 描述 | 狀態 |
|------|------|------|
| 📄 **DOCX 轉換** | Word 文件轉 Markdown、HTML | ✅ 已支援 |
| 📑 **PDF 處理** | PDF 轉文字、HTML、JSON | ✅ 已支援 |
| 📊 **Excel 轉換** | 表格轉 CSV、JSON、Markdown | ✅ 已支援 |
| 🖼️ **圖片 OCR** | 圖片文字識別 | ✅ 已支援 |
| 🔄 **批次處理** | 並發批次轉換 | ✅ 已支援 |

### 🚀 快速開始

```bash
# 全域安裝
npm install -g docconvert-pro

# 單檔案轉換
docconvert convert document.docx -f markdown -o ./output

# 批次轉換
docconvert batch ./documents -f html -o ./output -r

# 啟用 OCR
docconvert convert image.png -f txt --ocr
```

### 📄 開源協議

[MIT](LICENSE)

---

## English

### 🎉 Introduction

DocConvert Pro is a powerful all-in-one document conversion and processing tool designed to solve various pain points for developers and everyday users in document processing.

**Differentiation Highlights**:
- ✅ **Multi-format Conversion** - Support 20+ format conversions
- ✅ **Batch Processing** - Folder-level batch conversion
- ✅ **Smart OCR** - Integrated Tesseract.js for image text recognition
- ✅ **Metadata Extraction** - Auto-extract document metadata
- ✅ **Plugin Architecture** - Easy to extend with custom converters

### ✨ Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| 📄 **DOCX Conversion** | Word to Markdown, HTML | ✅ Supported |
| 📑 **PDF Processing** | PDF to Text, HTML, JSON | ✅ Supported |
| 📊 **Excel Conversion** | Spreadsheets to CSV, JSON, Markdown | ✅ Supported |
| 🖼️ **Image OCR** | Image text recognition | ✅ Supported |
| 🔄 **Batch Processing** | Concurrent batch conversion | ✅ Supported |

### 🚀 Quick Start

```bash
# Global installation
npm install -g docconvert-pro

# Single file conversion
docconvert convert document.docx -f markdown -o ./output

# Batch conversion
docconvert batch ./documents -f html -o ./output -r

# Enable OCR
docconvert convert image.png -f txt --ocr
```

### 📄 License

[MIT](LICENSE)

---

<div align="center">

**Made with ❤️ by [gitstq](https://github.com/gitstq)**

</div>
