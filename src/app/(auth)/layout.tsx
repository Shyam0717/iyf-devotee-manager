import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Login | IYF Devotee Manager',
    description: 'Sign in to manage devotees and track spiritual progress',
};

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex">
            {/* Left side - decorative */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 items-center justify-center p-12 relative overflow-hidden">
                {/* Decorative circles */}
                <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

                <div className="relative z-10 text-center text-white max-w-md">
                    <div className="text-6xl mb-6">🙏</div>
                    <h1 className="text-4xl font-bold mb-4">
                        IYF Devotee Manager
                    </h1>
                    <p className="text-xl text-white/90 mb-6">
                        Nurturing spiritual growth through dedicated care
                    </p>
                    <div className="flex items-center justify-center gap-4 text-white/80 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-white/80 rounded-full" />
                            Track Attendance
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-white/80 rounded-full" />
                            Manage Students
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-white/80 rounded-full" />
                            Follow-up Care
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side - form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
                <div className="w-full max-w-md">
                    {children}
                </div>
            </div>
        </div>
    );
}
