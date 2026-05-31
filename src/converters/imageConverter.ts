/**
 * 图片文件转换器
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import sharp from 'sharp';
import { createWorker } from 'tesseract.js';
import { ConversionOptions, DocumentMetadata, OutputFormat } from '../types';

/**
 * 转换图片文件
 */
export async function convertImage(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const { format, enableOCR, ocrLanguage } = options;

  // 如果是格式转换（如 PNG 转 JPG）
  if (['png', 'jpg'].includes(format)) {
    await convertImageFormat(inputPath, outputPath, format as 'png' | 'jpg', options);
    return;
  }

  // 如果需要 OCR 或转换为文本格式
  if (enableOCR && ['txt', 'markdown', 'json'].includes(format)) {
    await convertImageWithOCR(inputPath, outputPath, format, options);
    return;
  }

  throw new Error(`不支持从图片转换为 ${format}，请启用 OCR 功能`);
}

/**
 * 转换图片格式
 */
async function convertImageFormat(
  inputPath: string,
  outputPath: string,
  targetFormat: 'png' | 'jpg',
  options: ConversionOptions
): Promise<void> {
  const image = sharp(inputPath);
  
  if (targetFormat === 'png') {
    await image.png().toFile(outputPath);
  } else {
    await image.jpeg({ quality: 90 }).toFile(outputPath);
  }
}

/**
 * 使用 OCR 转换图片
 */
async function convertImageWithOCR(
  inputPath: string,
  outputPath: string,
  format: OutputFormat,
  options: ConversionOptions
): Promise<void> {
  const worker = await createWorker(ocrLanguage || 'chi_sim+eng');
  
  try {
    const { data: { text } } = await worker.recognize(inputPath);
    
    let content: string;
    
    switch (format) {
      case 'txt':
        content = text;
        break;
      case 'markdown':
        content = `# OCR 识别结果\n\n${text}`;
        break;
      case 'json':
        const metadata = await sharp(inputPath).metadata();
        content = JSON.stringify({
          ocrText: text,
          imageMetadata: {
            width: metadata.width,
            height: metadata.height,
            format: metadata.format,
            size: (await fs.stat(inputPath)).size,
          },
        }, null, 2);
        break;
      default:
        content = text;
    }
    
    await fs.writeFile(outputPath, content, 'utf-8');
  } finally {
    await worker.terminate();
  }
}

/**
 * 提取图片元数据
 */
export async function extractImageMetadata(inputPath: string): Promise<DocumentMetadata> {
  const metadata = await sharp(inputPath).metadata();
  const stats = await fs.stat(inputPath);

  return {
    title: path.basename(inputPath),
    fileSize: stats.size,
    modificationDate: stats.mtime,
    metadata: {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      density: metadata.density,
      hasAlpha: metadata.hasAlpha,
      channels: metadata.channels,
    },
  };
}

/**
 * 批量处理图片
 */
export async function batchConvertImages(
  inputPaths: string[],
  outputDir: string,
  options: ConversionOptions
): Promise<void> {
  const { format } = options;
  
  if (!['png', 'jpg'].includes(format)) {
    throw new Error('批量转换图片仅支持格式转换（png/jpg）');
  }

  await fs.ensureDir(outputDir);

  for (const inputPath of inputPaths) {
    const baseName = path.basename(inputPath, path.extname(inputPath));
    const outputPath = path.join(outputDir, `${baseName}.${format}`);
    await convertImageFormat(inputPath, outputPath, format as 'png' | 'jpg', options);
  }
}

/**
 * 调整图片大小
 */
export async function resizeImage(
  inputPath: string,
  outputPath: string,
  width?: number,
  height?: number,
  options: { fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside' } = {}
): Promise<void> {
  const image = sharp(inputPath);
  
  if (width || height) {
    await image.resize(width, height, { 
      fit: options.fit || 'inside',
      withoutEnlargement: true 
    }).toFile(outputPath);
  } else {
    await image.toFile(outputPath);
  }
}

/**
 * 压缩图片
 */
export async function compressImage(
  inputPath: string,
  outputPath: string,
  quality: number = 80
): Promise<void> {
  const metadata = await sharp(inputPath).metadata();
  
  if (metadata.format === 'jpeg' || metadata.format === 'jpg') {
    await sharp(inputPath).jpeg({ quality }).toFile(outputPath);
  } else if (metadata.format === 'png') {
    await sharp(inputPath).png({ quality }).toFile(outputPath);
  } else if (metadata.format === 'webp') {
    await sharp(inputPath).webp({ quality }).toFile(outputPath);
  } else {
    // 默认转换为 JPEG
    await sharp(inputPath).jpeg({ quality }).toFile(outputPath);
  }
}

/**
 * 检查是否支持该转换
 */
export function supportsConversion(inputFormat: string, outputFormat: OutputFormat): boolean {
  const supportedInputs = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'];
  if (!supportedInputs.includes(inputFormat)) return false;
  
  // 图片格式互转
  if (['png', 'jpg'].includes(outputFormat)) return true;
  
  // 通过 OCR 转为文本
  if (['txt', 'markdown', 'json'].includes(outputFormat)) return true;
  
  return false;
}
