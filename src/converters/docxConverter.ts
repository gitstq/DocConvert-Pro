/**
 * DOCX 文件转换器
 */

import * as mammoth from 'mammoth';
import * as fs from 'fs-extra';
import TurndownService from 'turndown';
import { ConversionOptions, DocumentMetadata, OutputFormat } from '../types';
import { getFileNameWithoutExt } from '../utils/fileUtils';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
});

/**
 * 转换 DOCX 文件
 */
export async function convertDocx(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const { format } = options;

  switch (format) {
    case 'markdown':
      await convertDocxToMarkdown(inputPath, outputPath, options);
      break;
    case 'html':
      await convertDocxToHtml(inputPath, outputPath, options);
      break;
    case 'txt':
      await convertDocxToText(inputPath, outputPath, options);
      break;
    default:
      throw new Error(`不支持从 DOCX 转换为 ${format}`);
  }
}

/**
 * DOCX 转 Markdown
 */
async function convertDocxToMarkdown(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const result = await mammoth.convertToMarkdown(
    { path: inputPath },
    {
      styleMap: [
        "p[style-name='Heading 1'] => # ",
        "p[style-name='Heading 2'] => ## ",
        "p[style-name='Heading 3'] => ### ",
      ],
    }
  );

  let markdown = result.value;

  // 处理图片提取
  if (options.extractImages) {
    markdown = await extractImagesFromDocx(inputPath, markdown, options);
  }

  await fs.writeFile(outputPath, markdown, 'utf-8');
}

/**
 * DOCX 转 HTML
 */
async function convertDocxToHtml(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const result = await mammoth.convertToHtml(
    { path: inputPath },
    {
      styleMap: [
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
      ],
    }
  );

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${getFileNameWithoutExt(inputPath)}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        h1, h2, h3 { color: #333; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
        pre { background: #f4f4f4; padding: 16px; border-radius: 6px; overflow-x: auto; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f4f4f4; }
    </style>
</head>
<body>
${result.value}
</body>
</html>`;

  await fs.writeFile(outputPath, html, 'utf-8');
}

/**
 * DOCX 转纯文本
 */
async function convertDocxToText(
  inputPath: string,
  outputPath: string,
  options: ConversionOptions
): Promise<void> {
  const result = await mammoth.extractRawText({ path: inputPath });
  await fs.writeFile(outputPath, result.value, 'utf-8');
}

/**
 * 从 DOCX 提取图片
 */
async function extractImagesFromDocx(
  inputPath: string,
  markdown: string,
  options: ConversionOptions
): Promise<string> {
  // 使用 mammoth 的图片转换器提取图片
  const imageDir = options.imageOutputDir || './images';
  await fs.ensureDir(imageDir);

  let imageIndex = 0;

  const result = await mammoth.convertToMarkdown(
    { path: inputPath },
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        imageIndex++;
        const imageName = `image_${String(imageIndex).padStart(3, '0')}.${image.contentType.split('/')[1] || 'png'}`;
        const imagePath = `${imageDir}/${imageName}`;
        
        const buffer = await image.read();
        await fs.writeFile(imagePath, buffer);
        
        return {
          src: imagePath,
          alt: `Image ${imageIndex}`,
        };
      }),
    }
  );

  return result.value;
}

/**
 * 提取 DOCX 元数据
 */
export async function extractDocxMetadata(inputPath: string): Promise<DocumentMetadata> {
  // mammoth 不直接提供元数据提取，这里返回基础信息
  const stats = await fs.stat(inputPath);
  
  return {
    modificationDate: stats.mtime,
    fileSize: stats.size,
  };
}

/**
 * 检查是否支持该转换
 */
export function supportsConversion(inputFormat: string, outputFormat: OutputFormat): boolean {
  if (inputFormat !== 'docx') return false;
  
  const supportedOutputs: OutputFormat[] = ['markdown', 'html', 'txt'];
  return supportedOutputs.includes(outputFormat);
}
