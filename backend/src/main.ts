import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // 全局前缀
  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 全局过滤器
  app.useGlobalFilters(new HttpExceptionFilter());

  // 全局拦截器
  app.useGlobalInterceptors(new TransformInterceptor());

  // CORS
  const corsOrigin = configService.get('CORS_ORIGIN') || '*';
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Swagger文档
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('餐厅点餐SaaS系统API')
      .setDescription('完整的企业级餐厅点餐多租户解决方案')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('认证', '登录、注册、Token刷新')
      .addTag('商户', '商户管理')
      .addTag('门店', '门店管理')
      .addTag('菜单', '菜单和菜品管理')
      .addTag('桌台', '桌台管理')
      .addTag('订单', '订单管理')
      .addTag('支付', '支付处理')
      .addTag('发票', '电子发票')
      .addTag('订阅', 'SaaS订阅管理')
      .addTag('账单', '财务账单')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  const port = configService.get('PORT') || 3000;
  await app.listen(port);

  console.log(`
    🚀 应用启动成功!
    📝 API地址: http://localhost:${port}/${apiPrefix}
    📚 API文档: http://localhost:${port}/api-docs
    🌍 环境: ${process.env.NODE_ENV || 'development'}
  `);
}

bootstrap();
