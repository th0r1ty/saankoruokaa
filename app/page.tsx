export default function Page() {
  return (
    <main className="w-full h-screen bg-slate-50 flex items-center justify-center overflow-hidden">
      <iframe
        src="/index.html"
        className="w-full h-full border-0"
        title="Epassi Prototype"
      />
    </main>
  );
}
