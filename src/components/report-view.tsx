"use client";

import { ArrowRight, CheckCircle2, Cpu, FileText, Layers, Lightbulb, Rocket, Copy, Download, Check, Edit2, Save, X, RefreshCcw, Activity, Mail } from "lucide-react";
import { useState, useRef } from "react";
import { updateAuditAction, regenerateSectionAction, emailAuditAction } from "@/app/actions";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';
import { ChatInterface } from "./chat-interface";

interface EvaluationData {
    executiveSummary: string;
    maturityScores?: {
        overall: number;
        breakdown: { [key: string]: number };
    };
    useCases: { title: string; description: string; impact: string }[];
    recommendedTools: { name: string; category: string; reason: string }[];
    roadmap: { phase: string; focus: string; steps: string[] }[];
}

interface ReportViewProps {
    data: EvaluationData;
    onReset?: () => void;
    auditId?: string; // Optional: Needed for saving changes
}

export function ReportView({ data: initialData, onReset, auditId }: ReportViewProps) {
    const [data, setData] = useState(initialData);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);

    // Deep copy for rollback
    const originalData = useRef(initialData);

    const handleSave = async () => {
        if (!auditId) return;
        setIsSaving(true);
        try {
            const result = await updateAuditAction(auditId, data);
            if (result.success) {
                setIsEditing(false);
                originalData.current = data; // Update baseline
            } else {
                alert("Failed to save changes.");
            }
        } catch (error) {
            console.error("Save Error:", error);
            alert("An error occurred while saving.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setData(originalData.current);
        setIsEditing(false);
    };

    const handleRegenerate = async (section: string) => {
        if (!auditId) return;
        setRegeneratingSection(section);
        try {
            const result = await regenerateSectionAction(auditId, section);
            if (result.success && result.data) {
                setData(result.data);
                originalData.current = result.data; // Update baseline
            } else {
                alert("Failed to regenerate section. Context might be missing or API error.");
            }
        } catch (error) {
            console.error("Regenerate Error:", error);
            alert("An error occurred while regenerating.");
        } finally {
            setRegeneratingSection(null);
        }
    };

    const handleCopy = async () => {
        const text = `
# Digital Transformation Strategy

## Executive Summary
${data.executiveSummary}

## Digital Maturity
Overall Score: ${data.maturityScores?.overall ?? 'N/A'}/100

## High-Impact AI Use Cases
${data.useCases.map(u => `- **${u.title}** (${u.impact} Impact): ${u.description}`).join('\n')}

## Recommended Tech Stack
${data.recommendedTools.map(t => `- **${t.name}** (${t.category}): ${t.reason}`).join('\n')}

## Implementation Roadmap
${data.roadmap.map(r => `### ${r.phase}: ${r.focus}\n${r.steps.map(s => `- ${s}`).join('\n')}`).join('\n\n')}
    `.trim();

        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy", err);
        }
    };

    // Helper to update use case fields
    const updateUseCase = (idx: number, field: string, value: string) => {
        const newUseCases = [...data.useCases];
        newUseCases[idx] = { ...newUseCases[idx], [field]: value };
        setData({ ...data, useCases: newUseCases });
    };

    const RegenerateButton = ({ section }: { section: string }) => {
        if (!auditId || isEditing) return null;
        const isLoading = regeneratingSection === section;

        return (
            <button
                onClick={() => handleRegenerate(section)}
                disabled={isLoading || regeneratingSection !== null}
                className="ml-auto p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-all disabled:opacity-50"
                title="Regenerate this section with AI"
            >
                <RefreshCcw className={`w-4 h-4 ${isLoading ? 'animate-spin text-primary' : ''}`} />
            </button>
        );
    };

    // Prepare chart data
    const chartData = data.maturityScores ? Object.entries(data.maturityScores.breakdown).map(([key, value]) => ({
        subject: key,
        A: value,
        fullMark: 100
    })) : [];

    // --- FUNCIÓN QUE FALTABA AGREGADA AQUÍ ---
    const handleExportMarkdown = () => {
        const text = `
# Digital Transformation Strategy

## Executive Summary
${data.executiveSummary}

## Digital Maturity
Overall Score: ${data.maturityScores?.overall ?? 'N/A'}/100

## High-Impact AI Use Cases
${data.useCases.map(u => `- **${u.title}** (${u.impact} Impact): ${u.description}`).join('\n')}

## Recommended Tech Stack
${data.recommendedTools.map(t => `- **${t.name}** (${t.category}): ${t.reason}`).join('\n')}

## Implementation Roadmap
${data.roadmap.map(r => `### ${r.phase}: ${r.focus}\n${r.steps.map(s => `- ${s}`).join('\n')}`).join('\n\n')}
        `.trim();

        const blob = new Blob([text], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-report-${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    // -----------------------------------------

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Actions Bar */}
            <div className="flex flex-wrap justify-end gap-3 print:hidden sticky top-4 z-50">
                {auditId && (
                    <>
                        {isEditing ? (
                            <>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium shadow-lg"
                                >
                                    {isSaving ? <span className="animate-pulse">Saving...</span> : <><Save className="w-4 h-4" /> Save Changes</>}
                                </button>
                                <button
                                    onClick={handleCancel}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors text-sm font-medium shadow-lg"
                                >
                                    <X className="w-4 h-4" /> Cancel
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors text-sm font-medium border border-primary/20 backdrop-blur-md"
                            >
                                <Edit2 className="w-4 h-4" /> Edit Report
                            </button>
                        )}
                    </>
                )}

                <div className="h-8 w-px bg-border hidden sm:block" />

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors text-sm font-medium"
                >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied" : "Copy"}
                </button>

                <button
                    onClick={() => {
                        const email = window.prompt("Enter recipient email address:");
                        if (email) {
                            emailAuditAction(auditId!, email).then(() => alert(`Report sent to ${email}!`));
                        }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors text-sm font-medium"
                >
                    <Mail className="w-4 h-4" /> Email
                </button>
                <button
                    onClick={handleExportMarkdown}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors text-sm font-medium"
                >
                    <FileText className="w-4 h-4" /> Export MD
                </button>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                    <Download className="w-4 h-4" /> Export PDF
                </button>
            </div>

            {/* Header / Summary */}
            <section className="bg-card border border-border rounded-xl p-8 shadow-lg relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-3xl font-bold flex items-center gap-3">
                        <FileText className="w-8 h-8 text-primary" /> Executive Summary
                    </h2>
                    <RegenerateButton section="executiveSummary" />
                </div>

                {isEditing ? (
                    <textarea
                        value={data.executiveSummary}
                        onChange={(e) => setData({ ...data, executiveSummary: e.target.value })}
                        className="w-full min-h-[150px] p-4 bg-secondary/30 border border-primary/20 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                ) : (
                    <p className={`text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap ${regeneratingSection === 'executiveSummary' ? 'opacity-50 animate-pulse' : ''}`}>
                        {data.executiveSummary}
                    </p>
                )}
            </section>

            {/* Digital Maturity Assessment - Conditionally Rendered */}
            {data.maturityScores && (
                <section className="bg-card/50 border border-border rounded-xl p-8">
                    <h2 className="text-3xl font-bold flex items-center gap-3 mb-8">
                        <Activity className="w-8 h-8 text-indigo-500" /> Digital Maturity Assessment
                    </h2>

                    <div className="flex flex-col md:flex-row items-center gap-12">
                        {/* Score Card */}
                        <div className="flex flex-col items-center justify-center p-8 bg-background rounded-full w-48 h-48 border-4 border-indigo-500/20 shadow-xl relative">
                            <div className="text-4xl font-black text-foreground">{data.maturityScores.overall}</div>
                            <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest mt-1">Overall Score</div>
                        </div>

                        {/* Chart */}
                        <div className="w-full h-[300px] flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                                    <PolarGrid stroke="#e5e5e5" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'currentColor', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                    <Radar
                                        name="Maturity"
                                        dataKey="A"
                                        stroke="#6366f1"
                                        strokeWidth={3}
                                        fill="#6366f1"
                                        fillOpacity={0.3}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
                                        itemStyle={{ color: 'var(--foreground)' }}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>
            )}

            {/* AI Use Cases */}
            <section className="group">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                        <Lightbulb className="w-6 h-6 text-yellow-500" /> High-Impact AI Use Cases
                    </h3>
                    <RegenerateButton section="useCases" />
                </div>

                <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${regeneratingSection === 'useCases' ? 'opacity-50 animate-pulse' : ''}`}>
                    {data.useCases.map((useCase, idx) => (
                        <div key={idx} className="bg-card border border-border rounded-lg p-6 hover:shadow-md hover:border-primary/30 transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-secondary rounded-md">
                                    <Cpu className="w-5 h-5 text-primary" />
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${useCase.impact === 'High' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                                    }`}>
                                    {useCase.impact} Impact
                                </span>
                            </div>

                            {isEditing ? (
                                <div className="space-y-2">
                                    <input
                                        value={useCase.title}
                                        onChange={(e) => updateUseCase(idx, 'title', e.target.value)}
                                        className="w-full p-2 bg-secondary/30 border rounded font-bold"
                                    />
                                    <textarea
                                        value={useCase.description}
                                        onChange={(e) => updateUseCase(idx, 'description', e.target.value)}
                                        className="w-full p-2 bg-secondary/30 border rounded text-sm min-h-[80px]"
                                    />
                                </div>
                            ) : (
                                <>
                                    <h4 className="font-bold text-lg mb-2">{useCase.title}</h4>
                                    <p className="text-sm text-muted-foreground">{useCase.description}</p>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Recommended Tools */}
            <section className="group">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                        <Layers className="w-6 h-6 text-blue-500" /> Recommended Tech Stack
                    </h3>
                    <RegenerateButton section="recommendedTools" />
                </div>

                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${regeneratingSection === 'recommendedTools' ? 'opacity-50 animate-pulse' : ''}`}>
                    {data.recommendedTools.map((tool, idx) => (
                        <div key={idx} className="bg-secondary/30 border border-border rounded-lg p-4">
                            <h4 className="font-bold text-base mb-1 text-primary">{tool.name}</h4>
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{tool.category}</p>
                            <p className="text-xs text-muted-foreground border-t border-border/50 pt-2">{tool.reason}</p>
                        </div>
                    ))}
                </div>
                {isEditing && <p className="text-sm text-muted-foreground italic mt-2">* Editing currently limited to main sections for simplicity</p>}
            </section>

            {/* Roadmap */}
            <section className="relative group">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                        <Rocket className="w-6 h-6 text-emerald-500" /> Implementation Roadmap
                    </h3>
                    <RegenerateButton section="roadmap" />
                </div>

                <div className={`space-y-8 relative before:absolute before:inset-0 before:left-4 before:top-2 before:w-0.5 before:bg-border ${regeneratingSection === 'roadmap' ? 'opacity-50 animate-pulse' : ''}`}>
                    {data.roadmap.map((phase, idx) => (
                        <div key={idx} className="relative pl-12">
                            <div className="absolute left-[11px] top-1 w-3 h-3 bg-primary rounded-full ring-4 ring-background" />
                            <div className="bg-card border border-border rounded-lg p-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <span className="text-sm font-bold bg-secondary px-3 py-1 rounded-full">{phase.phase}</span>
                                    <h4 className="text-xl font-bold">{phase.focus}</h4>
                                </div>
                                <ul className="space-y-2">
                                    {phase.steps.map((step, sIdx) => (
                                        <li key={sIdx} className="flex items-start gap-2 text-muted-foreground">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                            <span>{step}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {onReset && !auditId && (
                <div className="flex justify-center pt-8 print:hidden">
                    <button
                        onClick={onReset}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ArrowRight className="w-4 h-4 rotate-180" /> Start New Audit
                    </button>
                </div>
            )}

            {/* Chat Interface - Only show if we have data to chat about */}
            <ChatInterface auditData={data} />
        </div>
    );
}