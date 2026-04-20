import { Inject, Injectable } from "@nestjs/common";
import { IUsuarioRepository, USUARIO_REPOSITORY } from "src/auth/domain/ports/usuario.repository.port";
import { RegistroDto } from "../dtos/registro.dto";
import { AppError } from "src/shared/infrastructure/errors/app.error";
import { Email } from "src/auth/domain/value-objects/email.vo";
import { Password } from "src/auth/domain/value-objects/password.vo";
import { Usuario } from "src/auth/domain/entities/usuario.entity";

interface RegistroResult {
    id: string;
    email: string;
}

@Injectable()
export class RegistrarUsuarioUseCase {
    constructor(
        @Inject(USUARIO_REPOSITORY)
        private readonly usuarioRepo: IUsuarioRepository,
    ) { }

    async execute(dto: RegistroDto): Promise<RegistroResult> {
        const existe = await this.usuarioRepo.findByEmail(dto.email);
        if (existe) throw AppError.emailYaRegistrado(dto.email);

        const email = new Email(dto.email);
        const password = await Password.crear(dto.password);

        const usuario = new Usuario({
            id: crypto.randomUUID(),
            email,
            password,
            intentosFallidos: 0,
            bloqueadoHasta: null,
            creadoEn: new Date(),
        });

        const guardado = await this.usuarioRepo.save(usuario);
        return {
            id: guardado.id,
            email: guardado.email.valor,
        }
    }
}