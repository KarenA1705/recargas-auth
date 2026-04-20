export class Email {
    readonly valor: string;

    constructor(valor: string) {
        if (!valor?.trim()) {
            throw new Error('El email no puede estar vacío')
        }

        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!regex.test(valor)) {
            throw new Error(`"${valor}" no es un email válido`)
        }
        this.valor = valor.toLowerCase().trim()
    }

    equals(otro: Email): boolean {
        return this.valor === otro.valor
    }

    toString(): string {
        return this.valor
    }
}