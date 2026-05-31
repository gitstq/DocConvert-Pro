/**
 * PDF 文件转换器
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import pdf from 'pdf-parse';
import { ConversionOptions, DocumentMetadata, OutputFormat } from '../types';
import { getFileNameWithoutExt } from '../utils/fileUtils';

/**
 * 转换 PDF 文件
 */
export async function convertPdf(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const { format } = options;

  switch (format) {
    case 'markdown':
    case 'txt':
      await convertPdfToText(inputPath, outputPath, options);
      break;
    case 'html':
      await convertPdfToHtml(inputPath, outputPath, options);
      break;
    case 'json':
      await convertPdfToJson(inputPath, outputPath, options);
      break;
    default:
      throw new Error(`不支持从 PDF 转换为 ${format}`);
  }
}

/**
 * PDF 转文本/Markdown
 */
async function convertPdfToText(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const dataBuffer = await fs.readFile(inputPath);
  const data = await pdf(dataBuffer);

  let content = data.text;

  // 如果是 Markdown 格式，添加一些基本格式
  if (options.format === 'markdown') {
    content = formatTextToMarkdown(content);
  }

  await fs.writeFile(outputPath, content, 'utf-8');
}

/**
 * PDF 转 HTML
 */
async function convertPdfToHtml(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const dataBuffer = await fs.readFile(inputPath);
  const data = await pdf(dataBuffer);

  const title = getFileNameWithoutExt(inputPath);
  const htmlContent = data.text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => `<p>${escapeHtml(line)}</p>`)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        p { margin: 0.5em 0; }
    </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

  await fs.writeFile(outputPath, html, 'utf-8');
}

/**
 * PDF 转 JSON
 */
async function convertPdfToJson(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const dataBuffer = await fs.readFile(inputPath);
  const data = await pdf(dataBuffer);

  const result = {
    title: getFileNameWithoutExt(inputPath),
    content: data.text,
    pageCount: data.numpages,
    info: data.info,
    metadata: {
      creationDate: data.info?.CreationDate,
      modificationDate: data.info?.ModDate,
      author: data.info?.Author,
      creator: data.info?.Creator,
      producer: data.info?.Producer,
    },
  };

  await fs.writeFile(outputPath, JSON.stringify(result, null, 2), 'utf-8');
}

/**
 * 提取 PDF 元数据
 */
export async function extractPdfMetadata(inputPath: string): Promise<DocumentMetadata> {
  const dataBuffer = await fs.readFile(inputPath);
  const data = await pdf(dataBuffer);

  return {
    title: data.info?.Title,
    author: data.info?.Author,
    pageCount: data.numpages,
    creationDate: data.info?.CreationDate ? new Date(data.info.CreationDate) : undefined,
    modificationDate: data.info?.ModDate ? new Date(data.info.ModDate) : undefined,
  };
}

/**
 * 格式化文本为 Markdown
 */
function formatTextToMarkdown(text: string): string {
  const lines = text.split('\n');
  const result: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    
    if (trimmed.length === 0) {
      result.push('');
      continue;
    }

    // 检测可能的标题（短行、全大写、以数字开头等）
    if (trimmed.length < 100 && /^[A-Z\s\d]+$/.test(trimmed)) {
      result.push(`## ${trimmed}`);
    } else if (/^\d+\.\s+/.test(trimmed)) {
      // 编号列表
      result.push(trimmed);
    } else if (/^[\*\-\+]\s+/.test(trimmed)) {
      // 项目符号列表
      result.push(trimmed);
    } else {
      result.push(trimmed);
    }
  }

  return result.join('\n\n');
}

/**
 * HTML 转义
 */
function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, char => htmlEscapes[char]);
}

/**
 * 检查是否支持该转换
 */
export function supportsConversion(inputFormat: string, outputFormat: OutputFormat): boolean {
  if (inputFormat !== 'pdf') return false;
  
  const supportedOutputs: OutputFormat[] = ['markdown', 'html', 'txt', 'json'];
  return supportedOutputs.includes(outputFormat);
}
