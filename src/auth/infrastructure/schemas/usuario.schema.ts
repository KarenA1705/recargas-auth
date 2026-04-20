import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument }            from 'mongoose'

export type UsuarioDocument = HydratedDocument<UsuarioSchemaClass>

@Schema({ collection: 'usuarios', timestamps: true })
export class UsuarioSchemaClass {

    @Prop({ required: true, unique: true, lowercase: true, trim: true })
    email!: string

    @Prop({ required: true })
    passwordHash!: string

    @Prop({ default: 0 })
    intentosFallidos!: number

    @Prop({ type: Date, default: null })
    bloqueadoHasta!: Date | null
}

export const UsuarioSchema = SchemaFactory.createForClass(UsuarioSchemaClass)