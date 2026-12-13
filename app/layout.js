import './globals.css';
import Image from 'next/image';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/ThemeProvider';
import ThemeToggle from '@/components/ThemeToggle';
import { UserRound } from 'lucide-react';
const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Asir Tasks',
  description: 'A simple free task management app.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen">
            <header className="container mx-auto py-4 px-4">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <Image
                    src="/logo.svg"
                    alt="Asir Tasks Logo"
                    width={40}
                    height={40}
                    priority
                    className="dark:invert"
                  />
                  <h1 className="text-xl tracking-tight">Asir Tasks</h1>
                </div>

                <nav className="flex items-center gap-2">
                  <ThemeToggle />
                  <Link
                    href="https://accounts.asiradnan.com/users/profile"
                    target="_blank"
                    className="p-2 hover:bg-accent hover:text-accent-foreground rounded-full transition-colors flex items-center justify-center"
                    aria-label="User Profile"
                  >
                    <UserRound className="h-6 w-6" />
                  </Link>
                </nav>
              </div>
            </header>

            <main className="container mx-auto px-4 flex-grow flex flex-col justify-start">
              {children}
            </main>

            <footer className="container mx-auto py-6 px-4 text-center text-sm">
              <Link
                href="https://github.com/asiradnan/tasks"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg
                  className="w-4 h-4"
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
            </footer>
          </div>

          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
