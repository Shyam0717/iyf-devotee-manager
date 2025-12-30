/**
 * Seed script to create the first super admin
 * Run with: npx tsx scripts/seed.ts
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_NAME = process.env.ADMIN_NAME || 'Super Admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

// User Schema (inline for seed script)
const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        role: { type: String, enum: ['super_admin', 'admin'], default: 'admin' },
        isActive: { type: Boolean, default: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seed() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI!);
        console.log('✅ Connected to MongoDB');

        // Check if any super admin exists
        const existingAdmin = await User.findOne({ role: 'super_admin' });

        if (existingAdmin) {
            console.log('ℹ️  A super admin already exists:');
            console.log(`   Name: ${existingAdmin.name}`);
            console.log(`   Email: ${existingAdmin.email}`);
            console.log('');
            console.log('   If you want to create a new super admin, delete the existing one first.');
        } else {
            // Hash password
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

            // Create super admin
            await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                role: 'super_admin',
                isActive: true,
            });

            console.log('');
            console.log('🎉 Super Admin created successfully!');
            console.log('');
            console.log('   ╔═══════════════════════════════════════╗');
            console.log('   ║        LOGIN CREDENTIALS              ║');
            console.log('   ╠═══════════════════════════════════════╣');
            console.log(`   ║  Email:    ${ADMIN_EMAIL.padEnd(25)} ║`);
            console.log(`   ║  Password: ${ADMIN_PASSWORD.padEnd(25)} ║`);
            console.log('   ╚═══════════════════════════════════════╝');
            console.log('');
            console.log('   🔐 Please change your password after first login!');
            console.log('');
        }
    } catch (error) {
        console.error('❌ Error during seeding:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
        process.exit(0);
    }
}

seed();
