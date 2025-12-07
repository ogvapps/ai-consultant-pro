"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6 text-center animate-in fade-in duration-500">
            <div className="relative">
                <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full" />
                <AlertTriangle className="w-24 h-24 text-yellow-500 relative z-10" />
            </div>

            <div className="space-y-2">
                <h2 className="text-4xl font-bold tracking-tight">System Malfunction</h2>
                <p className="text-xl text-muted-foreground max-w-md mx-auto">
                    An unexpected error has occurred. Our AI architects are investigating.
                </p>
                <div className="p-4 bg-secondary/50 rounded-md text-sm font-mono text-muted-foreground overflow-auto max-w-lg mx-auto">
                    {error.message || "Unknown Error"}
                </div>
            </div>

            <button
                onClick={() => reset()}
                className="px-6 py-3 bg-white text-black rounded-full font-bold hover:bg-gray-200 transition-all shadow-lg flex items-center gap-2"
            >
                <RefreshCw className="w-4 h-4" /> Try Again
            </button>
        </div>
    );
}
