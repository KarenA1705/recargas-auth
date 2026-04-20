import { Body, Controller, HttpCode, HttpStatus, Injectable, Post } from "@nestjs/common";
import { LoginDto } from "src/auth/application/dtos/login.dto";
import { RegistroDto } from "src/auth/application/dtos/registro.dto";
import { LoginUseCase } from "src/auth/application/use-cases/login.use-case";
import { RegistrarUsuarioUseCase } from "src/auth/application/use-cases/registrar-usuario.use-case";

interface RequestConUsuario extends Request {
    user: { id: string; email: string }
}

@Controller('auth')
export class AuthController {
    constructor(
        private readonly loginUseCase: LoginUseCase,
        private readonly registrarUsuarioUseCase: RegistrarUsuarioUseCase,
    ) { }

    @Post('registro')
    @HttpCode(HttpStatus.CREATED)
    async registro(@Body() dto: RegistroDto) {
        const result = await this.registrarUsuarioUseCase.execute(dto);
        return {
            id: result.id,
            email: result.email
        }
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto) {
        const result = await this.loginUseCase.execute(dto);
        return {
            token: result.token,
            usuario: result.usuario
        }
    }

    
}
