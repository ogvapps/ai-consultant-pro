import { ClientForm } from "@/components/client-form";

export default function NewClientPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
                    New Client Intake
                </h1>
                <p className="text-lg text-muted-foreground">
                    Complete the audit form to generate a comprehensive AI analysis.
                </p>
            </div>

            <ClientForm />
        </div>
    );
}
