"use client";

import { useState } from "react";
import { z } from "zod";
import { clientSchema, type ClientFormData } from "@/lib/schemas";
import { Loader2, Briefcase, Building2, Users, Wallet, Wrench, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateAuditAction } from "@/app/actions";
import { ReportView } from "@/components/report-view";

export function ClientForm() {
    const [errors, setErrors] = useState<Partial<Record<keyof ClientFormData, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [reportData, setReportData] = useState<any>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});
        setApiError(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get("name") as string,
            industry: formData.get("industry") as string,
            size: formData.get("size") as string,
            budget: formData.get("budget") as string,
            challenges: formData.get("challenges") as string,
            techStack: formData.get("techStack") as string,
        };

        const result = clientSchema.safeParse(data);

        if (!result.success) {
            const fieldErrors: any = {};
            result.error.issues.forEach((err) => {
                if (err.path[0]) fieldErrors[err.path[0]] = err.message;
            });
            setErrors(fieldErrors);
            setIsSubmitting(false);
            return;
        }

        try {
            const auditResult = await generateAuditAction(result.data);
            setReportData(auditResult);
        } catch (error) {
            console.error(error);
            setApiError("Failed to generate report. Please check the API Key or try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (reportData) {
        return <ReportView data={reportData} onReset={() => setReportData(null)} />;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto p-6 bg-card border border-border rounded-xl shadow-lg animate-in fade-in duration-500">
            <div className="space-y-2 mb-6">
                <h2 className="text-2xl font-bold tracking-tight">New Client Audit</h2>
                <p className="text-muted-foreground">
                    Enter company details to generate an AI-powered transformation plan.
                </p>
            </div>

            {apiError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> {apiError}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-primary" /> Company Name
                    </label>
                    <input
                        id="name"
                        name="name"
                        className={cn(
                            "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                            errors.name ? "border-destructive focus:ring-destructive/50" : "border-input"
                        )}
                        placeholder="Acme Corp"
                    />
                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>

                {/* Industry */}
                <div className="space-y-2">
                    <label htmlFor="industry" className="text-sm font-medium flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-primary" /> Industry
                    </label>
                    <select
                        id="industry"
                        name="industry"
                        className={cn(
                            "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                            errors.industry ? "border-destructive focus:ring-destructive/50" : "border-input"
                        )}
                    >
                        <option value="">Select Industry</option>
                        <option value="SaaS">SaaS / Technology</option>
                        <option value="Retail">Retail / E-commerce</option>
                        <option value="Finance">Finance / Fintech</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Logistics">Logistics / Manufacturing</option>
                        <option value="Other">Other</option>
                    </select>
                    {errors.industry && <p className="text-xs text-destructive">{errors.industry}</p>}
                </div>

                {/* Size */}
                <div className="space-y-2">
                    <label htmlFor="size" className="text-sm font-medium flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" /> Company Size
                    </label>
                    <select
                        id="size"
                        name="size"
                        className={cn(
                            "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                            errors.size ? "border-destructive focus:ring-destructive/50" : "border-input"
                        )}
                    >
                        <option value="">Select Size</option>
                        <option value="1-10">1-10 Employees</option>
                        <option value="11-50">11-50 Employees</option>
                        <option value="51-200">51-200 Employees</option>
                        <option value="200+">200+ Employees</option>
                    </select>
                    {errors.size && <p className="text-xs text-destructive">{errors.size}</p>}
                </div>

                {/* Budget */}
                <div className="space-y-2">
                    <label htmlFor="budget" className="text-sm font-medium flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-primary" /> Budget (Approx.)
                    </label>
                    <select
                        id="budget"
                        name="budget"
                        className={cn(
                            "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                            errors.budget ? "border-destructive focus:ring-destructive/50" : "border-input"
                        )}
                    >
                        <option value="">Select Budget</option>
                        <option value="< $5k">Less than $5k</option>
                        <option value="$5k - $20k">$5k - $20k</option>
                        <option value="$20k - $50k">$20k - $50k</option>
                        <option value="$50k+">$50k+</option>
                    </select>
                    {errors.budget && <p className="text-xs text-destructive">{errors.budget}</p>}
                </div>
            </div>

            {/* Tech Stack */}
            <div className="space-y-2">
                <label htmlFor="techStack" className="text-sm font-medium flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-primary" /> Current Tech Stack
                </label>
                <input
                    id="techStack"
                    name="techStack"
                    className={cn(
                        "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                        errors.techStack ? "border-destructive focus:ring-destructive/50" : "border-input"
                    )}
                    placeholder="e.g. AWS, React, Node.js, Salesforce..."
                />
                {errors.techStack && <p className="text-xs text-destructive">{errors.techStack}</p>}
            </div>

            {/* Challenges */}
            <div className="space-y-2">
                <label htmlFor="challenges" className="text-sm font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-primary" /> Current Challenges
                </label>
                <textarea
                    id="challenges"
                    name="challenges"
                    rows={4}
                    className={cn(
                        "w-full px-3 py-2 bg-secondary/50 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none",
                        errors.challenges ? "border-destructive focus:ring-destructive/50" : "border-input"
                    )}
                    placeholder="Describe legacy processes, inefficiencies, or specific pain points..."
                />
                {errors.challenges && <p className="text-xs text-destructive">{errors.challenges}</p>}
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 rounded-md font-bold hover:bg-primary/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-primary/20 relative overflow-hidden"
            >
                {isSubmitting && (
                    <div className="absolute inset-0 bg-primary/10 animate-pulse" />
                )}

                {isSubmitting ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="animate-pulse">Consulting AI Architect...</span>
                    </>
                ) : (
                    "Generate Transformation Plan"
                )}
            </button>
        </form>
    );
}
