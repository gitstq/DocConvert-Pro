#!/usr/bin/env node

/**
 * DocConvert Pro - 命令行接口
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import * as path from 'path';
import { ConversionOptions, OutputFormat } from './types';
import * as converters from './converters';
import * as fileUtils from './utils/fileUtils';
import { logger } from './utils/logger';

const program = new Command();

program
  .name('docconvert')
  .description('🚀 DocConvert Pro - 全能型文档转换与处理工具')
  .version('1.0.0');

// 单文件转换命令
program
  .command('convert')
  .alias('c')
  .description('转换单个文件')
  .argument('<input>', '输入文件路径')
  .requiredOption('-f, --format <format>', '输出格式 (markdown, html, pdf, txt, json, csv, yaml, docx, xlsx, png, jpg)')
  .option('-o, --output <path>', '输出目录')
  .option('-n, --name <name>', '输出文件名（不含扩展名）')
  .option('--extract-images', '提取图片')
  .option('--image-dir <dir>', '图片输出目录')
  .option('--ocr', '启用 OCR 识别')
  .option('--ocr-lang <lang>', 'OCR 语言（默认: chi_sim+eng）')
  .option('--preserve-formatting', '保留原始格式')
  .action(async (input: string, options: any) => {
    const spinner = ora('正在转换...').start();
    
    try {
      // 验证输入文件
      if (!(await fileUtils.fileExists(input))) {
        spinner.fail(chalk.red(`文件不存在: ${input}`));
        process.exit(1);
      }

      // 验证输出格式
      const format = options.format as OutputFormat;
      if (!fileUtils.isOutputFormatSupported(format)) {
        spinner.fail(chalk.red(`不支持的输出格式: ${format}`));
        process.exit(1);
      }

      const conversionOptions: ConversionOptions = {
        format,
        outputDir: options.output,
        outputName: options.name,
        extractImages: options.extractImages,
        imageOutputDir: options.imageDir,
        enableOCR: options.ocr,
        ocrLanguage: options.ocrLang,
        preserveFormatting: options.preserveFormatting,
      };

      const result = await converters.convertFile(input, conversionOptions);

      if (result.success) {
        spinner.succeed(chalk.green('转换成功！'));
        console.log('\n' + chalk.cyan('📄 转换结果:'));
        console.log(`  输入: ${chalk.gray(result.sourcePath)}`);
        console.log(`  输出: ${chalk.green(result.outputPath)}`);
        console.log(`  格式: ${result.inputFormat} → ${result.outputFormat}`);
        console.log(`  大小: ${fileUtils.formatFileSize(result.fileSize)}`);
        console.log(`  耗时: ${result.processingTime}ms`);
        
        if (result.metadata) {
          console.log('\n' + chalk.cyan('📊 元数据:'));
          if (result.metadata.title) console.log(`  标题: ${result.metadata.title}`);
          if (result.metadata.author) console.log(`  作者: ${result.metadata.author}`);
          if (result.metadata.pageCount) console.log(`  页数: ${result.metadata.pageCount}`);
          if (result.metadata.wordCount) console.log(`  字数: ${result.metadata.wordCount}`);
        }
      } else {
        spinner.fail(chalk.red(`转换失败: ${result.error}`));
        process.exit(1);
      }
    } catch (error) {
      spinner.fail(chalk.red(`转换出错: ${error}`));
      process.exit(1);
    }
  });

// 批量转换命令
program
  .command('batch')
  .alias('b')
  .description('批量转换文件')
  .argument('<input>', '输入文件或目录路径')
  .requiredOption('-f, --format <format>', '输出格式')
  .option('-o, --output <path>', '输出目录', './output')
  .option('-r, --recursive', '递归处理子目录', false)
  .option('-c, --concurrency <number>', '并发数', '3')
  .option('--filter <extensions...>', '文件过滤器（如: docx pdf）')
  .option('--ocr', '启用 OCR 识别')
  .option('--ocr-lang <lang>', 'OCR 语言')
  .action(async (input: string, options: any) => {
    try {
      // 获取文件列表
      const files = await fileUtils.getFileList(input, {
        recursive: options.recursive,
        filter: options.filter,
      });

      if (files.length === 0) {
        logger.warn('未找到可转换的文件');
        process.exit(0);
      }

      logger.title(`找到 ${files.length} 个文件，开始批量转换...`);

      const conversionOptions: ConversionOptions = {
        format: options.format as OutputFormat,
        outputDir: options.output,
        concurrency: parseInt(options.concurrency, 10),
        enableOCR: options.ocr,
        ocrLanguage: options.ocrLang,
      };

      const result = await converters.convertBatch(files, conversionOptions, (progress) => {
        process.stdout.write(`\r  进度: ${progress.percentage}% (${progress.current}/${progress.total})`);
      });

      console.log('\n');
      logger.title('📊 批量转换完成');
      logger.info(`总计: ${result.totalFiles} 个文件`);
      logger.success(`成功: ${result.successCount} 个`);
      if (result.failedCount > 0) {
        logger.error(`失败: ${result.failedCount} 个`);
      }
      logger.info(`总耗时: ${(result.totalProcessingTime / 1000).toFixed(2)}s`);

      // 显示失败的文件
      const failedResults = result.results.filter(r => !r.success);
      if (failedResults.length > 0) {
        console.log('\n' + chalk.red('❌ 失败的文件:'));
        failedResults.forEach(r => {
          console.log(`  - ${path.basename(r.sourcePath)}: ${r.error}`);
        });
      }
    } catch (error) {
      logger.error(`批量转换出错: ${error}`);
      process.exit(1);
    }
  });

// 列出支持的格式
program
  .command('formats')
  .alias('f')
  .description('列出支持的输入和输出格式')
  .action(() => {
    logger.title('📋 支持的格式');
    
    console.log(chalk.cyan('\n输入格式:'));
    const inputFormats = converters.getSupportedInputFormats();
    inputFormats.forEach(format => {
      console.log(`  • ${chalk.green(format)} - ${converters.getFormatDescription(format)}`);
    });
    
    console.log(chalk.cyan('\n输出格式:'));
    const outputFormats = converters.getSupportedOutputFormats();
    outputFormats.forEach(format => {
      console.log(`  • ${chalk.green(format)} - ${converters.getFormatDescription(format)}`);
    });
  });

// 检查转换支持
program
  .command('check')
  .description('检查指定格式转换是否支持')
  .argument('<input>', '输入格式')
  .argument('<output>', '输出格式')
  .action((input: string, output: string) => {
    const supported = converters.isConversionSupported(input as any, output as any);
    if (supported) {
      console.log(chalk.green(`✓ 支持 ${input} → ${output} 的转换`));
    } else {
      console.log(chalk.red(`✗ 不支持 ${input} → ${output} 的转换`));
    }
  });

// 交互式向导
program
  .command('wizard')
  .alias('w')
  .description('交互式转换向导')
  .action(async () => {
    const inquirer = await import('inquirer');
    
    const answers = await inquirer.default.prompt([
      {
        type: 'input',
        name: 'inputPath',
        message: '请输入文件或目录路径:',
        validate: (input: string) => input.length > 0 || '路径不能为空',
      },
      {
        type: 'list',
        name: 'format',
        message: '选择输出格式:',
        choices: converters.getSupportedOutputFormats(),
      },
      {
        type: 'input',
        name: 'outputDir',
        message: '输出目录:',
        default: './output',
      },
      {
        type: 'confirm',
        name: 'recursive',
        message: '是否递归处理子目录?',
        default: false,
        when: async (answers: any) => {
          const stats = await fileUtils.fileExists(answers.inputPath);
          if (!stats) return false;
          try {
            const fs = require('fs');
            return fs.statSync(answers.inputPath).isDirectory();
          } catch {
            return false;
          }
        },
      },
      {
        type: 'confirm',
        name: 'enableOCR',
        message: '是否启用 OCR 识别?',
        default: false,
      },
    ]);

    const files = await fileUtils.getFileList(answers.inputPath, {
      recursive: answers.recursive,
    });

    if (files.length === 0) {
      logger.warn('未找到可转换的文件');
      return;
    }

    logger.info(`找到 ${files.length} 个文件`);

    const conversionOptions: ConversionOptions = {
      format: answers.format as OutputFormat,
      outputDir: answers.outputDir,
      enableOCR: answers.enableOCR,
    };

    const result = await converters.convertBatch(files, conversionOptions);

    logger.title('转换完成');
    logger.success(`成功: ${result.successCount}/${result.totalFiles}`);
    if (result.failedCount > 0) {
      logger.error(`失败: ${result.failedCount}`);
    }
  });

// 解析命令行参数
program.parse();

// 如果没有参数，显示帮助
if (process.argv.length <= 2) {
  program.help();
}
