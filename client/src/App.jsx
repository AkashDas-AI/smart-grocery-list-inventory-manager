import { Routes, Route } from 'react-router-dom';

function FoundationHome() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-xl bg-white p-8 shadow-sm border border-slate-200 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Smart Grocery List &amp; Inventory Manager
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Phase 1 application foundation initialized. Ready for upcoming feature phases.
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FoundationHome />} />
    </Routes>
  );
}
