import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule } from "@nestjs/mongoose";
import { PassportModule } from "@nestjs/passport";
import { UsuarioSchema, UsuarioSchemaClass } from "./schemas/usuario.schema";
import { AuthController } from "./http/auth.controller";
import { RegistrarUsuarioUseCase } from "../application/use-cases/registrar-usuario.use-case";
import { LoginUseCase } from "../application/use-cases/login.use-case";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { JwtGuard } from "./guards/jwt.guard";
import { USUARIO_REPOSITORY } from "../domain/ports/usuario.repository.port";
import { UsuarioMongoRepository } from "./repositories/usuario.mongo.repo";
import { StringValue } from 'ms'
import { AuthGrpcController } from "./grpc/auth.grpc.controller";

@Module({
    imports: [
        ConfigModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') as StringValue },
            }),
        }),

        MongooseModule.forFeature([
            { name: UsuarioSchemaClass.name, schema: UsuarioSchema },
        ]),
    ],

    controllers: [AuthController,
        AuthGrpcController
    ],
    providers: [
        RegistrarUsuarioUseCase,
        LoginUseCase,
        JwtStrategy,
        JwtGuard,
        {
            provide: USUARIO_REPOSITORY,
            useClass: UsuarioMongoRepository,
        },
    ],

    exports: [JwtModule, JwtStrategy, JwtGuard],

})

export class AuthModule { }