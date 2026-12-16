import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProjectDocument = HydratedDocument<Project> & {
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  name!: string;

  @Prop({ default: '', trim: true, maxlength: 500 })
  description!: string;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
