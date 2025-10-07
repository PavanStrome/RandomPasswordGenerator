import Link from 'next/link';
import PasswordGenerator from '@/components/PasswordGenerator';

export default function Home() {
  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Password Generator</h1>
        <Link href="/vault" className="text-blue-600 underline">Go to Vault</Link>
      </header>
      <PasswordGenerator />
    </main>
  );
}
