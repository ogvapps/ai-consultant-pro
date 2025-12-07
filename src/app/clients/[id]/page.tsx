import { getAuditById } from "@/lib/db";
import { ReportView } from "@/components/report-view";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export default async function AuditPage({ params }: { params: { id: string } }) {
    const audit = await getAuditById(params.id);

    if (!audit) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
                <AlertTriangle className="w-12 h-12 text-yellow-500" />
                <h2 className="text-2xl font-bold">Audit Not Found</h2>
                <p className="text-muted-foreground">The requested audit report could not be found.</p>
                <Link href="/" className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                    Return to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-6 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                </Link>
                <div className="text-right">
                    <h1 className="text-2xl font-bold">{audit.name}</h1>
                    <p className="text-sm text-muted-foreground">{audit.industry} • {audit.date}</p>
                </div>
            </div>

            <ReportView
                data={audit.data}
                auditId={audit.id}
                onReset={() => { }} // No-op for now, or removal
            />
        </div>
    );
}
