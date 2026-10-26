export function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="border-teal/20 max-w-lg rounded-card border bg-white p-8 shadow-soft">
        <h1 className="mb-3 font-display text-3xl font-bold tracking-tight text-ink">
          SkillBridge
        </h1>
        <p className="font-body text-base leading-relaxed text-surface-muted">
          Campus micro-work platform connecting students to verified micro-tasks, virtual
          SkillCoins, and an Impact Passport.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-chip bg-teal-soft px-4 py-1.5 text-xs font-semibold text-teal">
          <span>Project Skeleton Initialized (F0)</span>
        </div>
      </div>
    </main>
  );
}

export default App;
