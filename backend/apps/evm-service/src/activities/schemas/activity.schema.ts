import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ActivityDocument = HydratedDocument<Activity> & {
  createdAt: Date;
  updatedAt: Date;
};

@Schema({ timestamps: true })
export class Activity {
  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId!: Types.ObjectId;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 120 })
  name!: string;

  @Prop({ required: true, min: 0 })
  bac!: number;

  @Prop({ required: true, min: 0, max: 100 })
  plannedProgress!: number;

  @Prop({ required: true, min: 0, max: 100 })
  actualProgress!: number;

  @Prop({ required: true, min: 0 })
  actualCost!: number;
}

export const ActivitySchema = SchemaFactory.createForClass(Activity);
