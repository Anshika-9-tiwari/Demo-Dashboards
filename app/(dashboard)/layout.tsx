import UniversalSidebar from "@/components/UniversalSidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex">
      <UniversalSidebar />
      <main className="flex-1 min-w-0 lg:ml-0 ">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}