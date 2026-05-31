/**
 * DocConvert Pro - 主入口
 * 
 * 提供程序化 API 接口
 */

export {
  convertFile,
  convertBatch,
  isConversionSupported,
  getSupportedInputFormats,
  getSupportedOutputFormats,
  getFormatDescription,
} from './converters';

export {
  ConversionOptions,
  ConversionResult,
  BatchConversionResult,
  DocumentMetadata,
  InputFormat,
  OutputFormat,
  ProgressCallback,
  ProgressInfo,
  ConverterPlugin,
} from './types';

export {
  getFileExtension,
  getFileNameWithoutExt,
  fileExists,
  ensureDir,
  getFileSize,
  formatFileSize,
  getInputFormat,
  isInputFormatSupported,
  isOutputFormatSupported,
  getOutputPath,
  getFileList,
  createTempDir,
  cleanupTempDir,
} from './utils/fileUtils';

export { logger, LogLevel } from './utils/logger';

// 版本信息
export const VERSION = '1.0.0';

// 默认导出
export default {
  VERSION,
};
