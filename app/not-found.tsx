export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50 font-sans">
      <div className="text-center">
        <h2 className="text-xl font-bold">Page not found</h2>
        <p className="mt-2 text-sm text-slate-600">Could not find requested resource</p>
      </div>
    </div>
  );
}
