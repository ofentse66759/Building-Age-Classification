const metricCards = [
  { label: 'Total pixels', value: '1,800', detail: 'Bundled sample cache', accent: 'cyan' },
  { label: 'Zero-shot F1', value: '0.50', detail: 'Amsterdam transfer run', accent: 'emerald' },
  { label: 'Block-CV F1', value: '0.56', detail: 'Madrid OOF estimate', accent: 'sky' },
  { label: '25-shot F1', value: '0.59', detail: 'Amsterdam benchmark', accent: 'amber' },
]

const classLegend = [
  { name: 'Historic', years: '≤ 1945', color: 'bg-blue-600' },
  { name: 'Mid-century', years: '1946–1975', color: 'bg-cyan-300' },
  { name: 'Recent', years: '1976–2000', color: 'bg-amber-400' },
  { name: 'Contemporary', years: '2001–2025', color: 'bg-red-500' },
]

const insights = [
  'Class imbalance bends the headline metric and weakens minority-era performance.',
  'Median Landsat features are more stable than first-observation shortcuts.',
  'Blue-band variance appears to encode city identity alongside age signal.',
  'Round-year labels may introduce measurement noise around decade boundaries.',
]

export default function App() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-2xl shadow-slate-950/40">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-lg font-bold text-cyan-300">
                P
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
                  Pixel / Age
                </p>
                <p className="text-xs text-slate-500">Mission control</p>
              </div>
            </div>

            <nav className="space-y-2 text-sm text-slate-300">
              {['Home', 'Data Overview', 'Model Performance', 'Predictions', 'City Comparison', 'Key Insights'].map(
                (item, index) => (
                  <a
                    key={item}
                    href="#"
                    className={
                      index === 0
                        ? 'flex items-center gap-3 rounded-xl bg-slate-800 px-3 py-2 text-cyan-300 ring-1 ring-cyan-500/30'
                        : 'flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-slate-800/80 hover:text-white'
                    }
                  >
                    <span className="inline-block h-2 w-2 rounded-full bg-current" />
                    {item}
                  </a>
                ),
              )}
            </nav>

            <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.7)]" />
                Browser model ready
              </div>
              <p className="mt-3 text-xs text-slate-400">v2.4 · 1,800 sampled 30m pixels cached locally</p>
            </div>
          </aside>

          <div className="space-y-6">
            <header className="overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/30 p-6 md:p-8">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">
                Landsat age intelligence
              </div>
              <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
                Building Age Classification
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-slate-300 md:text-base">
                Using multispectral satellite imagery to infer construction era from sampled 30m
                pixels, with transparent reporting on transfer and uncertainty.
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium uppercase tracking-[0.14em] text-slate-200">
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-2">
                  Smarter data
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-2">
                  Better transfer
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-2">
                  Sustainable cities
                </span>
              </div>
            </header>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {metricCards.map((card) => (
                <article
                  key={card.label}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-slate-950/30"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      {card.label}
                    </span>
                    <span
                      className={
                        card.accent === 'cyan'
                          ? 'rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-cyan-300'
                          : card.accent === 'emerald'
                            ? 'rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-emerald-300'
                            : card.accent === 'sky'
                              ? 'rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-sky-300'
                              : 'rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-300'
                      }
                    >
                      {card.value}
                    </span>
                  </div>
                  <p className="text-3xl font-bold text-white">{card.value}</p>
                  <p className="mt-2 text-xs text-slate-400">{card.detail}</p>
                </article>
              ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                      01 / Signal samples
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-white">Sampled areas</h2>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-700 bg-slate-950/80 p-4">
                    <div className="mb-3 h-36 rounded-xl bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.25),_transparent_35%),linear-gradient(135deg,#0f172a,#1f2937)]" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">Madrid</span>
                      <span className="text-slate-400">Recent · 1976–2000</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-700 bg-slate-950/80 p-4">
                    <div className="mb-3 h-36 rounded-xl bg-[radial-gradient(circle_at_center,_rgba(52,211,153,0.22),_transparent_35%),linear-gradient(135deg,#0f172a,#132b3d)]" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">Amsterdam</span>
                      <span className="text-slate-400">Mid-century · 1946–1975</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  02 / Age classes
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">Distribution</h2>

                <div className="mt-6 space-y-3">
                  {classLegend.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/60 px-3 py-2">
                      <div className="flex items-center gap-3">
                        <span className={`inline-block h-3 w-3 rounded-sm ${entry.color}`} />
                        <span className="text-sm text-slate-200">{entry.name}</span>
                      </div>
                      <span className="text-xs text-slate-400">{entry.years}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                03 / Model card
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">Model performance</h2>

              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-700">
                <table className="min-w-full divide-y divide-slate-700 text-left text-sm">
                  <thead className="bg-slate-950/80 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Method</th>
                      <th className="px-4 py-3 font-medium">Madrid</th>
                      <th className="px-4 py-3 font-medium">Amsterdam</th>
                      <th className="px-4 py-3 font-medium">5-shot</th>
                      <th className="px-4 py-3 font-medium">10-shot</th>
                      <th className="px-4 py-3 font-medium">25-shot</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 bg-slate-900 text-slate-200">
                    <tr>
                      <td className="px-4 py-3">Median bands</td>
                      <td className="px-4 py-3">0.53</td>
                      <td className="px-4 py-3">0.39</td>
                      <td className="px-4 py-3">0.44</td>
                      <td className="px-4 py-3">0.49</td>
                      <td className="px-4 py-3">0.56</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">Median + indices</td>
                      <td className="px-4 py-3">0.56</td>
                      <td className="px-4 py-3">0.42</td>
                      <td className="px-4 py-3">0.47</td>
                      <td className="px-4 py-3">0.52</td>
                      <td className="px-4 py-3">0.58</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">Per-city scaling</td>
                      <td className="px-4 py-3 text-emerald-300">0.56</td>
                      <td className="px-4 py-3 text-emerald-300">0.50</td>
                      <td className="px-4 py-3">0.51</td>
                      <td className="px-4 py-3">0.55</td>
                      <td className="px-4 py-3 text-emerald-300">0.59</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                04 / Analyst brief
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">Key insights</h2>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {insights.map((item, index) => (
                  <div key={item} className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4 text-sm text-slate-200">
                    <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs font-bold text-cyan-300">
                      {index + 1}
                    </span>
                    <p>{item}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-dashed border-cyan-500/40 bg-cyan-500/5 p-5 text-center text-sm text-slate-200">
                <p>
                  <span className="font-semibold text-cyan-300">Bigger Picture — </span>
                  Move from satellite pixels to real-world impact by pairing honest uncertainty
                  with local evidence and planning context.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
