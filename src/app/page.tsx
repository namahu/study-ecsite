const foundationItems = [
  'App Router と TypeScript のセットアップ',
  'Tailwind CSS による共通スタイル基盤',
  'Shopify Storefront API 接続用の設定とクライアント',
  '今後の products / cart / search 拡張を見据えた責務分割',
];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col gap-10">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-slate-950/30">
        <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-medium text-emerald-200">
          Frontend Foundation
        </span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          study-ecsite のフロント基盤
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">
          Next.js と Shopify Storefront API
          を前提に、商品一覧・商品詳細・カートなどの後続実装へ接続しやすい
          ベースを整えています。
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {foundationItems.map((item) => (
          <article
            key={item}
            className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
          >
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
              Scope
            </p>
            <p className="mt-3 text-lg text-slate-100">{item}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
