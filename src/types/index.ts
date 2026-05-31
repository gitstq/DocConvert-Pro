/**
 * DocConvert Pro - 类型定义
 */

export interface ConversionOptions {
  /** 输出格式 */
  format: OutputFormat;
  /** 输出目录 */
  outputDir?: string;
  /** 输出文件名 */
  outputName?: string;
  /** 是否保留原始格式 */
  preserveFormatting?: boolean;
  /** 是否提取图片 */
  extractImages?: boolean;
  /** 图片输出目录 */
  imageOutputDir?: string;
  /** OCR 语言 */
  ocrLanguage?: string;
  /** 是否启用OCR */
  enableOCR?: boolean;
  /** 批量处理并发数 */
  concurrency?: number;
  /** 是否递归处理子目录 */
  recursive?: boolean;
  /** 文件过滤器 */
  filter?: string[];
  /** 自定义选项 */
  customOptions?: Record<string, any>;
}

export type OutputFormat = 
  | 'markdown' 
  | 'html' 
  | 'pdf' 
  | 'txt' 
  | 'json' 
  | 'csv' 
  | 'yaml'
  | 'docx'
  | 'xlsx'
  | 'png'
  | 'jpg';

export type InputFormat =
  | 'docx'
  | 'doc'
  | 'pdf'
  | 'xlsx'
  | 'xls'
  | 'pptx'
  | 'ppt'
  | 'html'
  | 'htm'
  | 'md'
  | 'markdown'
  | 'txt'
  | 'csv'
  | 'json'
  | 'yaml'
  | 'yml'
  | 'png'
  | 'jpg'
  | 'jpeg'
  | 'gif'
  | 'bmp'
  | 'webp';

export interface ConversionResult {
  /** 原始文件路径 */
  sourcePath: string;
  /** 输出文件路径 */
  outputPath: string;
  /** 输入格式 */
  inputFormat: InputFormat;
  /** 输出格式 */
  outputFormat: OutputFormat;
  /** 是否成功 */
  success: boolean;
  /** 错误信息 */
  error?: string;
  /** 处理时间(ms) */
  processingTime: number;
  /** 文件大小(字节) */
  fileSize: number;
  /** 提取的元数据 */
  metadata?: DocumentMetadata;
}

export interface DocumentMetadata {
  /** 标题 */
  title?: string;
  /** 作者 */
  author?: string;
  /** 创建时间 */
  creationDate?: Date;
  /** 修改时间 */
  modificationDate?: Date;
  /** 页数 */
  pageCount?: number;
  /** 字数 */
  wordCount?: number;
  /** 图片数量 */
  imageCount?: number;
  /** 表格数量 */
  tableCount?: number;
  /** 其他元数据 */
  [key: string]: any;
}

export interface BatchConversionResult {
  /** 总文件数 */
  totalFiles: number;
  /** 成功数 */
  successCount: number;
  /** 失败数 */
  failedCount: number;
  /** 结果列表 */
  results: ConversionResult[];
  /** 总处理时间(ms) */
  totalProcessingTime: number;
}

export interface ConverterPlugin {
  /** 插件名称 */
  name: string;
  /** 支持的输入格式 */
  supportedInputs: InputFormat[];
  /** 支持的输出格式 */
  supportedOutputs: OutputFormat[];
  /** 转换方法 */
  convert(inputPath: string, outputPath: string, options: ConversionOptions): Promise<void>;
  /** 提取元数据 */
  extractMetadata?(inputPath: string): Promise<DocumentMetadata>;
}

export interface ProgressInfo {
  /** 当前处理文件索引 */
  current: number;
  /** 总文件数 */
  total: number;
  /** 当前文件名 */
  currentFile: string;
  /** 进度百分比 */
  percentage: number;
}

export type ProgressCallback = (progress: ProgressInfo) => void;
