import { getAudits } from "@/lib/db";
import Link from "next/link";
import { BarChart3, Users, Clock, Plus, Activity } from "lucide-react";
import { AuditList } from "@/components/audit-list";

export default async function Home() {
  const { auth } = await import("@/auth");
  const session = await auth();

  // If not logged in, middleware catches it, but for safety:
  const audits = await getAudits(session?.user?.id);

  // Calculate stats
  const completedAudits = audits.filter(a => a.status === 'Completed');
  const activeClients = audits.length;
  const pending = audits.filter(a => a.status === 'Pending').length;

  // Calculate Average Maturity Score
  let totalScore = 0;
  let scoredAuditsCount = 0;

  completedAudits.forEach(audit => {
    if (audit.data?.maturityScores?.overall) {
      totalScore += audit.data.maturityScores.overall;
      scoredAuditsCount++;
    }
  });

  const avgMaturity = scoredAuditsCount > 0 ? Math.round(totalScore / scoredAuditsCount) : 0;

  const stats = {
    activeClients,
    reportsGenerated: completedAudits.length,
    pending,
    avgMaturity
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="mb-12 text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
          AI Transformation Consultant
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Automate your digital strategy audits. Generate comprehensive transformation plans in seconds using Gemini AI.
        </p>
        <Link
          href="/clients/new"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-bold text-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" /> New Client Audit
        </Link>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Audits</p>
              <h3 className="text-2xl font-bold">{stats.activeClients}</h3>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-lg">
              <BarChart3 className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reports Generated</p>
              <h3 className="text-2xl font-bold">{stats.reportsGenerated}</h3>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <Activity className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Maturity Score</p>
              <h3 className="text-2xl font-bold">{stats.avgMaturity}/100</h3>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-500/10 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending Actions</p>
              <h3 className="text-2xl font-bold">{stats.pending}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Audits List - Now using Client Component */}
      <AuditList initialData={audits} />
    </main>
  );
}
