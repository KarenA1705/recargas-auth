import {
    IsEmail,
    IsString,
    MinLength,
    Matches,
    IsNotEmpty,
} from 'class-validator'

export class RegistroDto {

    @IsNotEmpty({ message: 'El email no puede estar vacío' })
    @IsEmail({}, { message: 'El email no tiene un formato válido' })
    email!: string

    @IsNotEmpty({ message: 'La password no puede estar vacío' })
    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener mínimo 8 caracteres' })
    @Matches(/[A-Z]/, { message: 'La contraseña debe tener al menos una mayúscula' })
    @Matches(/[0-9]/, { message: 'La contraseña debe tener al menos un número' })
    password!: string
}