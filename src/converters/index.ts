/**
 * 转换器统一入口
 */

import { ConversionOptions, ConversionResult, OutputFormat, InputFormat, DocumentMetadata, BatchConversionResult, ProgressCallback, ProgressInfo } from '../types';
import * as fileUtils from '../utils/fileUtils';
import { logger } from '../utils/logger';
import * as docxConverter from './docxConverter';
import * as pdfConverter from './pdfConverter';
import * as excelConverter from './excelConverter';
import * as imageConverter from './imageConverter';

/**
 * 转换单个文件
 */
export async function convertFile(
  inputPath: string,
  options: ConversionOptions,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const startTime = Date.now();
  const inputFormat = fileUtils.getInputFormat(inputPath);
  
  if (!inputFormat) {
    return {
      sourcePath: inputPath,
      outputPath: '',
      inputFormat: 'txt',
      outputFormat: options.format,
      success: false,
      error: `不支持的输入文件格式: ${fileUtils.getFileExtension(inputPath)}`,
      processingTime: 0,
      fileSize: 0,
    };
  }

  // 检查转换是否支持
  if (!isConversionSupported(inputFormat, options.format)) {
    return {
      sourcePath: inputPath,
      outputPath: '',
      inputFormat,
      outputFormat: options.format,
      success: false,
      error: `不支持从 ${inputFormat} 转换为 ${options.format}`,
      processingTime: 0,
      fileSize: 0,
    };
  }

  // 确保输出目录存在
  const outputDir = options.outputDir || './output';
  await fileUtils.ensureDir(outputDir);

  // 生成输出路径
  const outputPath = fileUtils.getOutputPath(
    inputPath,
    outputDir,
    options.format,
    options.outputName
  );

  try {
    // 执行转换
    await executeConversion(inputPath, outputPath, inputFormat, options);

    const processingTime = Date.now() - startTime;
    const fileSize = await fileUtils.getFileSize(outputPath);
    const metadata = await extractMetadata(inputPath, inputFormat);

    return {
      sourcePath: inputPath,
      outputPath,
      inputFormat,
      outputFormat: options.format,
      success: true,
      processingTime,
      fileSize,
      metadata,
    };
  } catch (error) {
    const processingTime = Date.now() - startTime;
    
    return {
      sourcePath: inputPath,
      outputPath,
      inputFormat,
      outputFormat: options.format,
      success: false,
      error: error instanceof Error ? error.message : String(error),
      processingTime,
      fileSize: 0,
    };
  }
}

/**
 * 批量转换文件
 */
export async function convertBatch(
  inputPaths: string[],
  options: ConversionOptions,
  onProgress?: ProgressCallback
): Promise<BatchConversionResult> {
  const startTime = Date.now();
  const results: ConversionResult[] = [];
  
  const concurrency = options.concurrency || 3;
  const totalFiles = inputPaths.length;

  logger.info(`开始批量转换 ${totalFiles} 个文件...`);

  // 使用并发控制
  const queue = [...inputPaths];
  const workers: Promise<void>[] = [];
  let processedCount = 0;

  for (let i = 0; i < concurrency; i++) {
    workers.push(
      (async () => {
        while (queue.length > 0) {
          const inputPath = queue.shift()!;
          processedCount++;

          if (onProgress) {
            onProgress({
              current: processedCount,
              total: totalFiles,
              currentFile: inputPath,
              percentage: Math.round((processedCount / totalFiles) * 100),
            });
          }

          const result = await convertFile(inputPath, options);
          results.push(result);

          if (result.success) {
            logger.success(`[${processedCount}/${totalFiles}] ${fileUtils.getFileNameWithoutExt(inputPath)}`);
          } else {
            logger.error(`[${processedCount}/${totalFiles}] ${fileUtils.getFileNameWithoutExt(inputPath)}: ${result.error}`);
          }
        }
      })()
    );
  }

  await Promise.all(workers);

  const totalProcessingTime = Date.now() - startTime;
  const successCount = results.filter(r => r.success).length;
  const failedCount = results.length - successCount;

  return {
    totalFiles,
    successCount,
    failedCount,
    results,
    totalProcessingTime,
  };
}

/**
 * 执行具体转换
 */
async function executeConversion(
  inputPath: string,
  outputPath: string,
  inputFormat: InputFormat,
  options: ConversionOptions
): Promise<void> {
  switch (inputFormat) {
    case 'docx':
      await docxConverter.convertDocx(inputPath, outputPath, options);
      break;
    case 'pdf':
      await pdfConverter.convertPdf(inputPath, outputPath, options);
      break;
    case 'xlsx':
    case 'xls':
      await excelConverter.convertExcel(inputPath, outputPath, options);
      break;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
    case 'webp':
      await imageConverter.convertImage(inputPath, outputPath, options);
      break;
    default:
      throw new Error(`暂不支持 ${inputFormat} 格式的转换`);
  }
}

/**
 * 提取元数据
 */
async function extractMetadata(
  inputPath: string,
  inputFormat: InputFormat
): Promise<DocumentMetadata | undefined> {
  try {
    switch (inputFormat) {
      case 'docx':
        return await docxConverter.extractDocxMetadata(inputPath);
      case 'pdf':
        return await pdfConverter.extractPdfMetadata(inputPath);
      case 'xlsx':
      case 'xls':
        return await excelConverter.extractExcelMetadata(inputPath);
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'bmp':
      case 'webp':
        return await imageConverter.extractImageMetadata(inputPath);
      default:
        return undefined;
    }
  } catch (error) {
    logger.warn(`提取元数据失败: ${error}`);
    return undefined;
  }
}

/**
 * 检查转换是否支持
 */
export function isConversionSupported(
  inputFormat: InputFormat,
  outputFormat: OutputFormat
): boolean {
  // 检查各个转换器的支持情况
  if (docxConverter.supportsConversion(inputFormat, outputFormat)) return true;
  if (pdfConverter.supportsConversion(inputFormat, outputFormat)) return true;
  if (excelConverter.supportsConversion(inputFormat, outputFormat)) return true;
  if (imageConverter.supportsConversion(inputFormat, outputFormat)) return true;
  
  return false;
}

/**
 * 获取支持的输入格式列表
 */
export function getSupportedInputFormats(): InputFormat[] {
  return [
    'docx', 'doc', 'pdf', 'xlsx', 'xls', 'pptx', 'ppt',
    'html', 'htm', 'md', 'markdown', 'txt', 'csv', 'json',
    'yaml', 'yml', 'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'
  ];
}

/**
 * 获取支持的输出格式列表
 */
export function getSupportedOutputFormats(): OutputFormat[] {
  return [
    'markdown', 'html', 'pdf', 'txt', 'json', 'csv',
    'yaml', 'docx', 'xlsx', 'png', 'jpg'
  ];
}

/**
 * 获取格式对应的描述
 */
export function getFormatDescription(format: string): string {
  const descriptions: Record<string, string> = {
    'docx': 'Word 文档',
    'pdf': 'PDF 文档',
    'xlsx': 'Excel 表格',
    'pptx': 'PowerPoint 演示文稿',
    'html': 'HTML 网页',
    'markdown': 'Markdown 文档',
    'txt': '纯文本',
    'json': 'JSON 数据',
    'csv': 'CSV 表格',
    'yaml': 'YAML 配置',
    'png': 'PNG 图片',
    'jpg': 'JPEG 图片',
  };
  return descriptions[format] || format.toUpperCase();
}
