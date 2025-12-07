import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6 text-center animate-in fade-in duration-500">
            <div className="relative">
                <div className="absolute inset-0 bg-red-500/20 blur-3xl rounded-full" />
                <AlertCircle className="w-24 h-24 text-red-500 relative z-10" />
            </div>

            <div className="space-y-2">
                <h2 className="text-4xl font-bold tracking-tight">404 - Page Not Found</h2>
                <p className="text-xl text-muted-foreground max-w-md mx-auto">
                    The navigation system has lost the signal. The requested resource does not exist in this sector.
                </p>
            </div>

            <Link
                href="/"
                className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
            >
                Return to Dashboard
            </Link>
        </div>
    );
}
