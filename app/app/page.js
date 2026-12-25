import Image from 'next/image';
import Link from 'next/link';
import AppThemeToggle from '@/components/AppThemeToggle';

export const metadata = {
  title: 'Asir Tasks for Android',
  description:
    'Minimalist offline-first task manager for Android with automatic date sections, exact-alarm reminders, OLED dark mode, and optional cross-device cloud sync. Zero ads or tracking.',
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/app/',
  },
  openGraph: {
    type: 'website',
    url: 'https://tasks.asiradnan.com/app/',
    title: 'Asir Tasks for Android',
    description:
      'Minimalist offline-first task manager for Android with automatic date sections, exact-alarm reminders, and optional cloud sync with the web.',
    images: [
      {
        url: '/app/feature-1024x500.png',
        width: 1024,
        height: 500,
        alt: 'Asir Tasks for Android in light and dark mode',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Asir Tasks for Android',
    description:
      'Minimalist offline-first task manager for Android with automatic date sections, exact-alarm reminders, and optional cloud sync with the web.',
    images: ['/app/feature-1024x500.png'],
  },
};

export default function AndroidAppPage() {
  return (
    <div className="app-page">
      <AppThemeToggle />

      <main>
        <section className="app-hero">
          <div className="app-hero-intro">
            <Image
              className="app-icon"
              src="/app/icon-512.png"
              alt="Asir Tasks app icon"
              width={512}
              height={512}
              loading="eager"
            />
            <h1 id="main-title">Asir Tasks</h1>
            <p className="app-tagline">
              Minimalist offline-first task manager for Android. Organize your
              day into automatic date sections, get exact-alarm reminders, and
              optionally sync with the web. Zero ads or tracking.
            </p>

            <div className="app-cta-row">
              <a
                className="app-play-badge-link"
                href="https://play.google.com/store/apps/details?id=com.asiradnan.asirtasks"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  className="app-play-badge"
                  src="/app/google-play-badge.png"
                  alt="Get it on Google Play"
                  width={564}
                  height={168}
                  loading="eager"
                />
              </a>
              <Link href="/" className="app-web-link">
                Open web app <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

            <div className="app-showcase">
              <div className="app-device-shot app-device-shot--back">
                <Image
                  className="app-only-light"
                  src="/app/home-light.png"
                  alt="Asir Tasks light mode showing tasks grouped under Today, Tomorrow, Upcoming, and No date"
                  width={1205}
                  height={2535}
                  priority
                  fetchPriority="high"
                />
                <Image
                  className="app-only-dark"
                  src="/app/home-dark.png"
                  alt="Asir Tasks OLED dark mode showing tasks grouped under Today, Tomorrow, Upcoming, and No date"
                  width={1205}
                  height={2535}
                  priority
                  fetchPriority="high"
                />
              </div>
              <div className="app-device-shot app-device-shot--front">
                <Image
                  className="app-only-light"
                  src="/app/date-picker-light.png"
                  alt="Edit task screen in light mode with calendar date picker open"
                  width={1205}
                  height={2535}
                  loading="eager"
                />
                <Image
                  className="app-only-dark"
                  src="/app/time-picker-dark.png"
                  alt="Edit task screen in dark mode with clock time picker open"
                  width={1205}
                  height={2535}
                  loading="eager"
                />
              </div>
            </div>
          </section>

          <section className="app-features" aria-label="Features">
            <ul className="app-feature-list" role="list">
              <li>
                <h2>Offline-first sync</h2>
                <p>
                  Create, edit, and complete tasks offline, or sign in to sync
                  automatically across Android and the web.
                </p>
              </li>
              <li>
                <h2>Quick capture &amp; date sections</h2>
                <p>
                  Auto-groups tasks into Overdue, Today, Tomorrow, Upcoming, No
                  Date, and Completed—with Quick-Add shortcuts, inline search,
                  swipe-to-complete, and instant undo.
                </p>
              </li>
              <li>
                <h2>Actionable reminders</h2>
                <p>
                  Exact-alarm notifications with inline Mark Done and Snooze 15m
                  actions, deep links, and automatic restore across device
                  reboots.
                </p>
              </li>
              <li>
                <h2>Light &amp; OLED dark themes</h2>
                <p>
                  Crisp light theme, pure OLED black dark mode, and adaptive
                  layouts for phones and tablets with zero ads or tracking.
                </p>
              </li>
            </ul>
          </section>
        </main>

        <footer className="app-footer">
          <div className="app-footer-row">
            <ul className="app-footer-links" role="list">
              <li>
                <a
                  href="https://asiradnan.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Asir Adnan
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/asiradnan/tasks-android"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/asiradnan"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="mailto:hello@asiradnan.com">Email</a>
              </li>
              <li>
                <Link href="/">Web App</Link>
              </li>
              <li>
                <Link href="/app/privacy/">Privacy Policy</Link>
              </li>
            </ul>
          </div>
          <p className="app-fine-print">
            Offline-first Android app with optional cloud sync · Zero ads or
            third-party tracking.
          </p>
        </footer>
      </div>
  );
}
