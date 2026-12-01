const stats = [
  {
    label: "Transactions Monitored",
    value: "200,000",
    detail: "Training dataset records",
    icon: "↗",
  },
  {
    label: "AI Model",
    value: "Random Forest",
    detail: "35 input features",
    icon: "◈",
  },
  {
    label: "API Status",
    value: "Connected",
    detail: "Local FastAPI service",
    icon: "●",
  },
  {
    label: "Detection Engine",
    value: "Active",
    detail: "Ready for analysis",
    icon: "⌁",
  },
];

const transactions = [
  {
    id: "TXN0001",
    amount: "$25,000",
    risk: "Low",
    status: "Legitimate",
  },
  {
    id: "TXN0002",
    amount: "$8,500",
    risk: "Medium",
    status: "Review required",
  },
  {
    id: "TXN0003",
    amount: "$42,000",
    risk: "High",
    status: "Suspicious",
  },
];

export function OverviewView() {
  return (
    <main className="min-h-screen bg-[#080d18] p-5 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium tracking-widest text-blue-400">
              SENTINEL / INTELLIGENCE CENTER
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Fraud Monitoring Overview
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              AI-powered transaction risk analysis platform
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-emerald-400">
              ML API Ready
            </span>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-800 bg-[#111a2b] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {item.label}
                </p>
                <span className="text-xl text-blue-400">
                  {item.icon}
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-bold">
                {item.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                {item.detail}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#111a2b] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                AI Detection Engine
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your trained Random Forest model
              </p>
            </div>
            <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-400">
              35 Features
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Input</p>
              <p className="mt-2 font-semibold">Transaction Data</p>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Processing</p>
              <p className="mt-2 font-semibold">Random Forest AI</p>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Output</p>
              <p className="mt-2 font-semibold">Fraud Risk Prediction</p>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111a2b]">
          <div className="border-b border-slate-800 p-6">
            <h2 className="text-xl font-semibold">
              Transaction Activity
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Illustrative sample records, not live transactions
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Risk</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4 font-medium">{tx.id}</td>
                    <td className="p-4">{tx.amount}</td>
                    <td className="p-4">
                      <span
                        className={
                          tx.risk === "High"
                            ? "text-red-400"
                            : tx.risk === "Medium"
                            ? "text-yellow-400"
                            : "text-emerald-400"
                        }
                      >
                        {tx.risk}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">
                      {tx.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="text-center text-xs text-slate-500">
          SENTINEL AI Fraud Detection Platform
        </footer>
      </div>
    </main>
  );
}