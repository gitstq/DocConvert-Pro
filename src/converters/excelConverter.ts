/**
 * Excel 文件转换器
 */

import * as fs from 'fs-extra';
import * as xlsx from 'xlsx';
import { Parser } from 'json2csv';
import { ConversionOptions, DocumentMetadata, OutputFormat } from '../types';

/**
 * 转换 Excel 文件
 */
export async function convertExcel(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const { format } = options;

  switch (format) {
    case 'csv':
      await convertExcelToCsv(inputPath, outputPath, options);
      break;
    case 'json':
      await convertExcelToJson(inputPath, outputPath, options);
      break;
    case 'markdown':
      await convertExcelToMarkdown(inputPath, outputPath, options);
      break;
    case 'html':
      await convertExcelToHtml(inputPath, outputPath, options);
      break;
    case 'yaml':
      await convertExcelToYaml(inputPath, outputPath, options);
      break;
    default:
      throw new Error(`不支持从 Excel 转换为 ${format}`);
  }
}

/**
 * Excel 转 CSV
 */
async function convertExcelToCsv(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const workbook = xlsx.readFile(inputPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  
  if (data.length === 0) {
    await fs.writeFile(outputPath, '', 'utf-8');
    return;
  }

  // 使用 json2csv 转换
  const headers = data[0];
  const rows = data.slice(1).map(row => {
    const obj: Record<string, any> = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] || '';
    });
    return obj;
  });

  const parser = new Parser({ fields: headers });
  const csv = parser.parse(rows);
  
  await fs.writeFile(outputPath, csv, 'utf-8');
}

/**
 * Excel 转 JSON
 */
async function convertExcelToJson(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const workbook = xlsx.readFile(inputPath);
  const result: Record<string, any> = {};

  // 转换所有工作表
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);
    result[sheetName] = data;
  }

  await fs.writeFile(outputPath, JSON.stringify(result, null, 2), 'utf-8');
}

/**
 * Excel 转 Markdown
 */
async function convertExcelToMarkdown(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const workbook = xlsx.readFile(inputPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  
  if (data.length === 0) {
    await fs.writeFile(outputPath, '', 'utf-8');
    return;
  }

  const headers = data[0];
  const rows = data.slice(1);

  // 生成 Markdown 表格
  let markdown = '';
  
  // 表头
  markdown += '| ' + headers.join(' | ') + ' |\n';
  // 分隔符
  markdown += '|' + headers.map(() => ' --- ').join('|') + '|\n';
  // 数据行
  for (const row of rows) {
    markdown += '| ' + row.map(cell => String(cell || '')).join(' | ') + ' |\n';
  }

  await fs.writeFile(outputPath, markdown, 'utf-8');
}

/**
 * Excel 转 HTML
 */
async function convertExcelToHtml(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const workbook = xlsx.readFile(inputPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  
  if (data.length === 0) {
    await fs.writeFile(outputPath, '<p>空表格</p>', 'utf-8');
    return;
  }

  const headers = data[0];
  const rows = data.slice(1);

  let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Excel 表格</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px; }
        table { border-collapse: collapse; width: 100%; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background: #f4f4f4; font-weight: bold; }
        tr:nth-child(even) { background: #f9f9f9; }
        tr:hover { background: #f1f1f1; }
    </style>
</head>
<body>
    <table>
        <thead>
            <tr>${headers.map(h => `<th>${escapeHtml(String(h))}</th>`).join('')}</tr>
        </thead>
        <tbody>
            ${rows.map(row => `<tr>${headers.map((_, i) => `<td>${escapeHtml(String(row[i] || ''))}</td>`).join('')}</tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;

  await fs.writeFile(outputPath, html, 'utf-8');
}

/**
 * Excel 转 YAML
 */
async function convertExcelToYaml(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const workbook = xlsx.readFile(inputPath);
  const result: Record<string, any> = {};

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    result[sheetName] = xlsx.utils.sheet_to_json(worksheet);
  }

  // 简单的 YAML 转换
  const yaml = convertToYaml(result);
  await fs.writeFile(outputPath, yaml, 'utf-8');
}

/**
 * 简单的对象转 YAML
 */
function convertToYaml(obj: any, indent: number = 0): string {
  const spaces = '  '.repeat(indent);
  
  if (obj === null || obj === undefined) {
    return 'null';
  }
  
  if (typeof obj === 'string') {
    // 检查是否需要引号
    if (/[:#\[\]{},&*!?|>-'"%@`]/.test(obj) || obj.includes('\n')) {
      return JSON.stringify(obj);
    }
    return obj;
  }
  
  if (typeof obj === 'number' || typeof obj === 'boolean') {
    return String(obj);
  }
  
  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    return '\n' + obj.map(item => `${spaces}- ${convertToYaml(item, indent + 1).trimStart()}`).join('\n');
  }
  
  if (typeof obj === 'object') {
    const entries = Object.entries(obj);
    if (entries.length === 0) return '{}';
    return '\n' + entries.map(([key, value]) => {
      const valueStr = convertToYaml(value, indent + 1);
      if (valueStr.startsWith('\n')) {
        return `${spaces}${key}:${valueStr}`;
      }
      return `${spaces}${key}: ${valueStr}`;
    }).join('\n');
  }
  
  return String(obj);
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
 * 提取 Excel 元数据
 */
export async function extractExcelMetadata(inputPath: string): Promise<DocumentMetadata> {
  const workbook = xlsx.readFile(inputPath);
  const stats = await fs.stat(inputPath);

  // 计算总行数
  let totalRows = 0;
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const range = xlsx.utils.decode_range(worksheet['!ref'] || 'A1');
    totalRows += range.e.r - range.s.r + 1;
  }

  return {
    pageCount: workbook.SheetNames.length,
    wordCount: totalRows,
    modificationDate: stats.mtime,
    fileSize: stats.size,
  };
}

/**
 * 检查是否支持该转换
 */
export function supportsConversion(inputFormat: string, outputFormat: OutputFormat): boolean {
  if (!['xlsx', 'xls'].includes(inputFormat)) return false;
  
  const supportedOutputs: OutputFormat[] = ['csv', 'json', 'markdown', 'html', 'yaml'];
  return supportedOutputs.includes(outputFormat);
}
