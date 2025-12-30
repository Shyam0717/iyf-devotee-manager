import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFollowUp {
    date: Date;
    notes: string;
    outcome: 'positive' | 'neutral' | 'needs_attention';
    createdBy: mongoose.Types.ObjectId;
}

export interface ICaretakerAssignment extends Document {
    _id: mongoose.Types.ObjectId;
    student: mongoose.Types.ObjectId;
    caretaker: mongoose.Types.ObjectId;
    assignedDate: Date;
    status: 'active' | 'completed' | 'transferred';
    followUps: IFollowUp[];
    lastFollowUp?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const FollowUpSchema = new Schema<IFollowUp>(
    {
        date: {
            type: Date,
            required: true,
            default: Date.now,
        },
        notes: {
            type: String,
            required: true,
            maxlength: [1000, 'Notes cannot be more than 1000 characters'],
        },
        outcome: {
            type: String,
            enum: ['positive', 'neutral', 'needs_attention'],
            required: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { _id: true }
);

const CaretakerAssignmentSchema = new Schema<ICaretakerAssignment>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'Student',
            required: true,
        },
        caretaker: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        assignedDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['active', 'completed', 'transferred'],
            default: 'active',
        },
        followUps: [FollowUpSchema],
        lastFollowUp: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

CaretakerAssignmentSchema.index({ student: 1, status: 1 });
CaretakerAssignmentSchema.index({ caretaker: 1, status: 1 });

const CaretakerAssignment: Model<ICaretakerAssignment> =
    mongoose.models.CaretakerAssignment ||
    mongoose.model<ICaretakerAssignment>('CaretakerAssignment', CaretakerAssignmentSchema);

export default CaretakerAssignment;
