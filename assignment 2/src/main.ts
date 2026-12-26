import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export async function configureApp(app: import('@nestjs/common').INestApplication) {
  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  return app;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await configureApp(app);
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`FixFlow API listening on http://localhost:${port}/api`);
}

if (require.main === module) {
  bootstrap();
}
