import { Injectable, Inject } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { IUsuarioRepository, USUARIO_REPOSITORY, } from '../../domain/ports/usuario.repository.port'
import { LoginDto } from '../dtos/login.dto'
import { AppError } from 'src/shared/infrastructure/errors/app.error'

interface LoginResult {
    token: string
    usuario: { id: string; email: string }
}

@Injectable()
export class LoginUseCase {

    constructor(
        @Inject(USUARIO_REPOSITORY)
        private readonly usuarioRepo: IUsuarioRepository,
        private readonly jwtService: JwtService,
    ) { }

    async execute(dto: LoginDto): Promise<LoginResult> {
        const usuario = await this.usuarioRepo.findByEmail(dto.email)
        if (!usuario) throw AppError.credencialesIncorrectas()

        if (usuario.estaBloqueado()) {
            throw AppError.usuarioBloqueado(usuario.bloqueadoHasta!)
        }

        const passwordCorrecta = await usuario.password.verificar(dto.password)

        if (!passwordCorrecta) {
            const actualizado = usuario.registrarIntentoFallido()
            await this.usuarioRepo.update(actualizado)

            if (actualizado.estaBloqueado()) {
                throw AppError.usuarioBloqueado(actualizado.bloqueadoHasta!)
            }

            throw AppError.credencialesIncorrectas()
        }

        const actualizado = usuario.resetearIntentos()
        await this.usuarioRepo.update(actualizado)

        const payload = { sub: usuario.id, email: usuario.email.valor }
        const token = this.jwtService.sign(payload)

        return {
            token,
            usuario: { id: usuario.id, email: usuario.email.valor },
        }
    }
}