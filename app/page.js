import Link from 'next/link';
import { Smartphone } from 'lucide-react';
import Todo from '@/components/Todo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA] dark:bg-background text-foreground">
      <main className="w-full max-w-[680px] mx-auto px-3 sm:px-4 flex-grow flex flex-col">
        <Todo />
      </main>

      <footer className="w-full max-w-[680px] mx-auto py-6 px-4 text-center text-xs text-muted-foreground">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link
            href="/app/"
            className="inline-flex items-center gap-1.5 font-medium text-foreground/85 hover:text-foreground transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            Android App
          </Link>
          <Link
            href="/app/privacy/"
            className="hover:text-foreground transition-colors"
          >
            Privacy
          </Link>
          <Link
            href="https://github.com/asiradnan/tasks"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                clipRule="evenodd"
              />
            </svg>
            View on GitHub
          </Link>
        </div>
      </footer>
    </div>
  );
}