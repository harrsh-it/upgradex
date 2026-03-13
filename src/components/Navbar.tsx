import Link from 'next/link';
import { Target, User } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <Link href="/" className="flex items-center space-x-2 group">
                        <Target className="w-8 h-8 transition-colors" style={{ color: '#41431B' }} />
                        <span className="text-2xl font-bold tracking-wider transition-all" style={{ color: '#41431B' }}>Upgradex</span>
                    </Link>
                    <div className="flex items-center space-x-4">
                        <Link href="/dashboard" className="flex items-center gap-2 text-base font-bold hover:opacity-80 transition-opacity" style={{ color: '#41431B' }}>
                            <User className="w-5 h-5" />
                            <span>Dashboard</span>
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}
