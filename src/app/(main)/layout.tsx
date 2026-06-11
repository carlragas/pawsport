import { Sidebar } from "@/components/sidebar";
import { Footer } from "@/components/footer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1f10] via-[#0f2a16] to-[#0a1f10] overflow-x-hidden">
      <Sidebar />
      <main className="lg:ml-64 min-h-screen flex flex-col">
        {children}
        <Footer />
      </main>
    </div>
  );
}
