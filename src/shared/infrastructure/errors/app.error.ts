import { HttpException, HttpStatus } from "@nestjs/common";
import { ErrorCode } from "./error-codes";

interface ErrorBody {
    errorCode: ErrorCode;
    mensaje: string;
}

export class AppError extends HttpException {

    readonly errorCode: ErrorCode;
    constructor(errorCode: ErrorCode, mensaje: String, status: HttpStatus) {
        super({ errorCode, mensaje } as ErrorBody, status)
        this.errorCode = errorCode;
    }

    static emailYaRegistrado(email: string): AppError {
        return new AppError(ErrorCode.EMAIL_YA_REGISTRADO, `El email ${email} ya está registrado`, HttpStatus.CONFLICT);
    }

    static credencialesIncorrectas(): AppError {
        return new AppError(
            ErrorCode.CREDENCIALES_INCORRECTAS,
            'Email o contraseña incorrectos',
            HttpStatus.UNAUTHORIZED,
        )
    }

    static usuarioBloqueado(hasta: Date): AppError {
        return new AppError(
            ErrorCode.USUARIO_BLOQUEADO,
            `Usuario bloqueado hasta las ${hasta.toLocaleTimeString('es-CO')}`,
            HttpStatus.FORBIDDEN,
        )
    }

    static tokenInvalido(): AppError {
        return new AppError(
            ErrorCode.TOKEN_INVALIDO,
            'Token inválido o expirado',
            HttpStatus.UNAUTHORIZED,
        )
    }

    static noEncontrado(recurso: string, id: string): AppError {
        return new AppError(
            ErrorCode.RECURSO_NO_ENCONTRADO,
            `${recurso} con id ${id} no encontrado`,
            HttpStatus.NOT_FOUND,
        )
    }
}