import Link from "next/link";
import { Cpu, LogOut, User } from "lucide-react";
import { auth, signOut } from "@/auth";

export async function Navigation() {
    const session = await auth();

    return (
        <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50 print:hidden">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <Cpu className="w-6 h-6 text-primary" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">AIConsultant Pro</span>
                </Link>

                {session?.user && (
                    <nav className="flex items-center gap-6">
                        <Link
                            href="/"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/clients/new"
                            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                            New Client
                        </Link>
                        <div className="h-4 w-px bg-border" />
                        <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {session.user.name ?? 'Consultant'}
                            </span>
                            <form
                                action={async () => {
                                    "use server";
                                    await signOut();
                                }}
                            >
                                <button className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-full hover:bg-destructive/10" title="Sign Out">
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </nav>
                )}
            </div>
        </header>
    );
}
