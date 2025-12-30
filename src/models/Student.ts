import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudent extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    phone: string;
    email?: string;
    photo?: {
        url: string;
        publicId: string;
    };
    address?: string;
    dateOfBirth?: Date;
    joinDate: Date;
    status: 'active' | 'inactive' | 'graduated' | 'dropped';
    caretaker?: mongoose.Types.ObjectId;
    notes?: string;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
    {
        name: {
            type: String,
            required: [true, 'Please provide student name'],
            trim: true,
            maxlength: [100, 'Name cannot be more than 100 characters'],
        },
        phone: {
            type: String,
            required: [true, 'Please provide phone number'],
            trim: true,
            maxlength: [15, 'Phone number cannot be more than 15 characters'],
        },
        email: {
            type: String,
            lowercase: true,
            trim: true,
            sparse: true,
        },
        photo: {
            url: { type: String },
            publicId: { type: String },
        },
        address: {
            type: String,
            trim: true,
            maxlength: [500, 'Address cannot be more than 500 characters'],
        },
        dateOfBirth: {
            type: Date,
        },
        joinDate: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'graduated', 'dropped'],
            default: 'active',
        },
        caretaker: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        notes: {
            type: String,
            maxlength: [2000, 'Notes cannot be more than 2000 characters'],
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

StudentSchema.index({ name: 'text', phone: 'text', email: 'text' });

const Student: Model<IStudent> = mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema);

export default Student;
