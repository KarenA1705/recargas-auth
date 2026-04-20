import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './shared/infrastructure/filters/http-exception.filter';
import { ResponseInterceptor } from './shared/infrastructure/interceptors/response.interceptor';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { existsSync } from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }))

  app.useGlobalFilters(new HttpExceptionFilter())
  app.useGlobalInterceptors(new ResponseInterceptor())

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(__dirname, '..', 'src', 'proto', 'auth.proto'),
      url: '0.0.0.0:5001',
    },
  })
  const protoPath = join(__dirname, '..', 'src', 'proto', 'auth.proto')
  console.log('Proto path:', protoPath)
  console.log('Proto existe:', existsSync(protoPath))


  await app.startAllMicroservices()

  const port = config.get<number>('PORT') ?? 3001

  await app.listen(port);
  console.log(`Servicio Auth corriendo en http://localhost:${port}`)
  console.log(`Auth gRPC  → localhost:5001`)
}
bootstrap();
