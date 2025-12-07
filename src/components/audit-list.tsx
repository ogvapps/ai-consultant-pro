"use client";

import { AuditRecord } from "@/lib/db";
import Link from "next/link";
import { ArrowUpRight, Trash2, Search, X } from "lucide-react";
import { useState } from "react";
import { deleteAuditAction } from "@/app/actions";

export function AuditList({ initialData }: { initialData: AuditRecord[] }) {
    const [audits, setAudits] = useState(initialData);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    const filteredAudits = audits.filter(audit =>
        audit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        audit.industry.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation if clicking on row
        if (!confirm("Are you sure you want to delete this audit? This action cannot be undone.")) return;

        setIsDeleting(id);
        try {
            const result = await deleteAuditAction(id);
            if (result.success) {
                setAudits(prev => prev.filter(a => a.id !== id));
            } else {
                alert("Failed to delete audit");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred while deleting");
        } finally {
            setIsDeleting(null);
        }
    };

    return (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-xl font-bold">Recent Audits</h2>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-secondary/50 border border-transparent focus:border-primary rounded-md text-sm outline-none transition-all"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>
            </div>

            <div className="divide-y divide-border">
                {filteredAudits.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        {searchTerm ? "No audits found matching your search." : "No audits found. Start a new one!"}
                    </div>
                ) : (
                    filteredAudits.map((client) => (
                        <div key={client.id} className="p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors group relative">
                            <Link href={`/clients/${client.id}`} className="absolute inset-0 z-0">
                                <span className="sr-only">View Report</span>
                            </Link>

                            <div className="flex items-center gap-4 z-10 pointer-events-none">
                                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                    {client.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{client.name}</h3>
                                    <p className="text-sm text-muted-foreground">{client.industry} • {client.date}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 z-10">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium pointer-events-none ${client.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'
                                    }`}>
                                    {client.status}
                                </span>

                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={(e) => handleDelete(client.id, e)}
                                        disabled={isDeleting === client.id}
                                        className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-full transition-colors relative z-20"
                                        title="Delete Audit"
                                    >
                                        {isDeleting === client.id ? (
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Trash2 className="w-4 h-4" />
                                        )}
                                    </button>
                                    <div className="p-2 text-muted-foreground pointer-events-none">
                                        <ArrowUpRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
