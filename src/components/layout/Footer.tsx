export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4 text-sm text-slate-400">
        <p>Headless commerce foundation with Next.js and Shopify.</p>
        <p>{new Date().getFullYear()} study-ecsite</p>
      </div>
    </footer>
  );
}
