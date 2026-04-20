import { Email } from "../value-objects/email.vo";
import { Password } from "../value-objects/password.vo";

interface UsuarioProps {
    id: string;
    email: Email;
    password: Password;
    intentosFallidos: number;
    bloqueadoHasta: Date | null;
    creadoEn: Date;
}

export class Usuario {
    readonly id: string
    readonly email: Email
    readonly password: Password
    readonly intentosFallidos: number
    readonly bloqueadoHasta: Date | null
    readonly creadoEn: Date

    constructor(props: UsuarioProps) {
        this.id = props.id
        this.email = props.email
        this.password = props.password
        this.intentosFallidos = props.intentosFallidos
        this.bloqueadoHasta = props.bloqueadoHasta
        this.creadoEn = props.creadoEn
    }

    estaBloqueado(): boolean {
        if (!this.bloqueadoHasta) return false
        return new Date() < this.bloqueadoHasta
    }

    registrarIntentoFallido(): Usuario {
        const nuevosIntentos = this.intentosFallidos + 1
        const bloqueadoHasta = nuevosIntentos >= 3
            ? new Date(Date.now() + 5 * 60 * 1000)
            : null

        return new Usuario({
            id: this.id,
            email: this.email,
            password: this.password,
            intentosFallidos: nuevosIntentos,
            bloqueadoHasta,
            creadoEn: this.creadoEn,
        })
    }

    resetearIntentos(): Usuario {
        return new Usuario({
            id: this.id,
            email: this.email,
            password: this.password,
            intentosFallidos: 0,
            bloqueadoHasta: null,
            creadoEn: this.creadoEn,
        })
    }
}