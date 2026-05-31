/**
 * 文件工具函数
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import { glob } from 'glob';
import * as mime from 'mime-types';
import { InputFormat, OutputFormat } from '../types';

/**
 * 获取文件扩展名
 */
export function getFileExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase().replace('.', '');
}

/**
 * 获取文件名（不含扩展名）
 */
export function getFileNameWithoutExt(filePath: string): string {
  return path.basename(filePath, path.extname(filePath));
}

/**
 * 获取文件MIME类型
 */
export function getMimeType(filePath: string): string | false {
  return mime.lookup(filePath);
}

/**
 * 检查文件是否存在
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * 确保目录存在
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.ensureDir(dirPath);
}

/**
 * 获取文件大小
 */
export async function getFileSize(filePath: string): Promise<number> {
  const stats = await fs.stat(filePath);
  return stats.size;
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * 扩展名到输入格式的映射
 */
const EXT_TO_INPUT_FORMAT: Record<string, InputFormat> = {
  'docx': 'docx',
  'doc': 'doc',
  'pdf': 'pdf',
  'xlsx': 'xlsx',
  'xls': 'xls',
  'pptx': 'pptx',
  'ppt': 'ppt',
  'html': 'html',
  'htm': 'htm',
  'md': 'md',
  'markdown': 'markdown',
  'txt': 'txt',
  'csv': 'csv',
  'json': 'json',
  'yaml': 'yaml',
  'yml': 'yml',
  'png': 'png',
  'jpg': 'jpg',
  'jpeg': 'jpeg',
  'gif': 'gif',
  'bmp': 'bmp',
  'webp': 'webp',
};

/**
 * 根据文件路径获取输入格式
 */
export function getInputFormat(filePath: string): InputFormat | null {
  const ext = getFileExtension(filePath);
  return EXT_TO_INPUT_FORMAT[ext] || null;
}

/**
 * 验证输入格式是否支持
 */
export function isInputFormatSupported(format: string): format is InputFormat {
  return Object.values(EXT_TO_INPUT_FORMAT).includes(format as InputFormat);
}

/**
 * 验证输出格式是否支持
 */
export function isOutputFormatSupported(format: string): format is OutputFormat {
  const supportedOutputs: OutputFormat[] = [
    'markdown', 'html', 'pdf', 'txt', 'json', 'csv', 'yaml',
    'docx', 'xlsx', 'png', 'jpg'
  ];
  return supportedOutputs.includes(format as OutputFormat);
}

/**
 * 获取输出文件路径
 */
export function getOutputPath(
  inputPath: string,
  outputDir: string,
  outputFormat: OutputFormat,
  outputName?: string
): string {
  const baseName = outputName || getFileNameWithoutExt(inputPath);
  const outputExt = getOutputExtension(outputFormat);
  return path.join(outputDir, `${baseName}.${outputExt}`);
}

/**
 * 获取输出格式的扩展名
 */
function getOutputExtension(format: OutputFormat): string {
  const extMap: Record<OutputFormat, string> = {
    'markdown': 'md',
    'html': 'html',
    'pdf': 'pdf',
    'txt': 'txt',
    'json': 'json',
    'csv': 'csv',
    'yaml': 'yaml',
    'docx': 'docx',
    'xlsx': 'xlsx',
    'png': 'png',
    'jpg': 'jpg',
  };
  return extMap[format];
}

/**
 * 批量获取文件列表
 */
export async function getFileList(
  inputPath: string,
  options: {
    recursive?: boolean;
    filter?: string[];
  } = {}
): Promise<string[]> {
  const { recursive = false, filter } = options;
  
  const stats = await fs.stat(inputPath);
  
  if (stats.isFile()) {
    return [inputPath];
  }
  
  if (stats.isDirectory()) {
    const pattern = recursive ? '**/*' : '*';
    const files = await glob(pattern, {
      cwd: inputPath,
      absolute: true,
      nodir: true,
    });
    
    if (filter && filter.length > 0) {
      return files.filter(file => {
        const ext = getFileExtension(file);
        return filter.includes(ext);
      });
    }
    
    return files;
  }
  
  return [];
}

/**
 * 读取文件内容为Buffer
 */
export async function readFileBuffer(filePath: string): Promise<Buffer> {
  return fs.readFile(filePath);
}

/**
 * 写入文件
 */
export async function writeFile(
  filePath: string,
  content: string | Buffer
): Promise<void> {
  await fs.writeFile(filePath, content);
}

/**
 * 复制文件
 */
export async function copyFile(src: string, dest: string): Promise<void> {
  await fs.copy(src, dest);
}

/**
 * 删除文件
 */
export async function deleteFile(filePath: string): Promise<void> {
  await fs.remove(filePath);
}

/**
 * 创建临时目录
 */
export async function createTempDir(prefix: string = 'docconvert-'): Promise<string> {
  return fs.mkdtemp(path.join(require('os').tmpdir(), prefix));
}

/**
 * 清理临时目录
 */
export async function cleanupTempDir(tempDir: string): Promise<void> {
  await fs.remove(tempDir);
}
