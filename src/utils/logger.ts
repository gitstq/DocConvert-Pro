/**
 * 日志工具
 */

import chalk from 'chalk';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  SILENT = 4,
}

class Logger {
  private level: LogLevel = LogLevel.INFO;

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.log(chalk.gray(`[DEBUG] ${message}`), ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.INFO) {
      console.log(chalk.blue(`[INFO] ${message}`), ...args);
    }
  }

  success(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.INFO) {
      console.log(chalk.green(`✓ ${message}`), ...args);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.WARN) {
      console.log(chalk.yellow(`⚠ ${message}`), ...args);
    }
  }

  error(message: string, ...args: any[]): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(chalk.red(`✗ ${message}`), ...args);
    }
  }

  title(message: string): void {
    if (this.level <= LogLevel.INFO) {
      console.log('\n' + chalk.bold.cyan(message));
      console.log(chalk.cyan('='.repeat(message.length)));
    }
  }

  subtitle(message: string): void {
    if (this.level <= LogLevel.INFO) {
      console.log(chalk.bold(message));
    }
  }

  table(data: Record<string, any>): void {
    if (this.level <= LogLevel.INFO) {
      console.table(data);
    }
  }

  newLine(): void {
    if (this.level <= LogLevel.INFO) {
      console.log();
    }
  }
}

export const logger = new Logger();
