import { config as loadEnv } from 'dotenv';
import { resolve } from 'path';
import 'reflect-metadata';

// リポジトリルートから起動しても backend/.env を読む（既定の dotenv は cwd の .env のみ）
loadEnv({ path: resolve(__dirname, '..', '.env') });
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(3000);
}

bootstrap();
