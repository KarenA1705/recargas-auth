import { Injectable } from "@nestjs/common";
import { Model } from "mongoose";
import { Usuario } from "src/auth/domain/entities/usuario.entity";
import { IUsuarioRepository } from "src/auth/domain/ports/usuario.repository.port";
import { UsuarioDocument, UsuarioSchemaClass } from "../schemas/usuario.schema";
import { Email } from "src/auth/domain/value-objects/email.vo";
import { Password } from "src/auth/domain/value-objects/password.vo";
import { InjectModel } from "@nestjs/mongoose";

@Injectable()
export class UsuarioMongoRepository implements IUsuarioRepository {

    constructor(
        @InjectModel(UsuarioSchemaClass.name)
        private readonly model: Model<UsuarioDocument>,
    ) { }

    async save(usuario: Usuario): Promise<Usuario> {
        const doc = new this.model({
            email: usuario.email.valor,
            passwordHash: usuario.password.hash,
            intentosFallidos: usuario.intentosFallidos,
            bloqueadoHasta: usuario.bloqueadoHasta,
        });

        const saved = await doc.save();
        return this.toDomain(saved);
    }

    async findByEmail(email: string): Promise<Usuario | null> {
        const doc = await this.model.findOne({ email }).exec();
        return doc ? this.toDomain(doc) : null;
    }

    async findById(id: string): Promise<Usuario | null> {
        const doc = await this.model.findById(id).exec()
        return doc ? this.toDomain(doc) : null
    }

    async update(usuario: Usuario): Promise<Usuario> {
        const doc = await this.model.findByIdAndUpdate(
            usuario.id,
            {
                intentosFallidos: usuario.intentosFallidos,
                bloqueadoHasta: usuario.bloqueadoHasta,
            },
            {
                new: true
            },
        ).exec();

        if (!doc) throw new Error(`Usuario ${usuario.id} no encontrado al actualizar`)
        return this.toDomain(doc)
    }

    private toDomain(doc: UsuarioDocument): Usuario {
        return new Usuario({
            id: (doc._id as { toString(): string }).toString(),
            email: new Email(doc.email),
            password: Password.desdeHash(doc.passwordHash),
            intentosFallidos: doc.intentosFallidos,
            bloqueadoHasta: doc.bloqueadoHasta,
            creadoEn: (doc as unknown as { createdAt: Date }).createdAt,
        })
    }

}