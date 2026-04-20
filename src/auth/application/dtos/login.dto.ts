import { IsEmail, IsString, IsNotEmpty } from 'class-validator'

export class LoginDto {

    @IsNotEmpty({ message: 'El email no puede estar vacío' })
    @IsEmail({}, { message: 'El email no tiene un formato válido' })
    email!: string

    @IsNotEmpty({ message: 'La contraseña no puede estar vacía' })
    @IsString()
    password!: string
}