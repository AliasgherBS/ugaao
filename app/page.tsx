import ThemeToggle from '../components/theme-toggle.tsx';

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <span className="wordmark">ugaao</span>
        <ThemeToggle />
      </header>
    </main>
  );
}
