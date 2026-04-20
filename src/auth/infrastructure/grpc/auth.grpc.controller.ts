import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { IUsuarioRepository, USUARIO_REPOSITORY } from '../../domain/ports/usuario.repository.port'
import { Inject } from '@nestjs/common'

interface ValidarUsuarioRequest {
  usuarioId: string
}

interface ValidarUsuarioResponse {
  existe: boolean
  activo: boolean
  mensaje: string
}

@Controller()
export class AuthGrpcController {

  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) { }

  @GrpcMethod('AuthService', 'ValidarUsuario')
  async validarUsuario(
    data: ValidarUsuarioRequest
  ): Promise<ValidarUsuarioResponse> {

    console.log('RAW data recibida:', JSON.stringify(data))
    console.log('Tipo:', typeof data)
    console.log('Keys:', Object.keys(data))

    const usuario = await this.usuarioRepo.findById(data.usuarioId)
    console.log(data)
    if (!usuario) {
      return { existe: false, activo: false, mensaje: 'Usuario no encontrado' }
    }

    if (usuario.estaBloqueado()) {
      return { existe: true, activo: false, mensaje: 'Usuario bloqueado' }
    }

    return { existe: true, activo: true, mensaje: 'Usuario válido' }
  }
}