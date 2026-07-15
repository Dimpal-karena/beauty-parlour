import { Sidebar } from "@/components/sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="md:pl-[248px]">
        <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-7 sm:px-6 md:pt-9">{children}</div>
      </main>
    </div>
  );
}
