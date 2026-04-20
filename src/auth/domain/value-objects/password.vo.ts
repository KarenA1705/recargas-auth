import * as bcrypt from 'bcrypt'

export class Password {

    readonly hash: string
    private constructor(hash: string) {
        this.hash = hash;
    }

    static async crear(plainText: string): Promise<Password> {
        if (!plainText || plainText.length < 8) {
            throw new Error('La contraseña debe tener mínimo 8 caracteres')
        }
        if (!/[A-Z]/.test(plainText)) {
            throw new Error('La contraseña debe tener al menos una mayúscula')
        }
        if (!/[0-9]/.test(plainText)) {
            throw new Error('La contraseña debe tener al menos un número')
        }

        const hash = await bcrypt.hash(plainText, 10);
        return new Password(hash);
    }

    static desdeHash(hash: string): Password {
        return new Password(hash)
    }

    async verificar(plainText: string): Promise<boolean> {
        return bcrypt.compare(plainText, this.hash)
    }
}