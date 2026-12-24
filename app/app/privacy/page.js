import Image from 'next/image';
import Link from 'next/link';
import AppThemeToggle from '@/components/AppThemeToggle';

export const metadata = {
  title: 'Privacy Policy · Asir Tasks',
  description: 'Privacy Policy for Asir Tasks on Android and the web.',
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/app/privacy/',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="app-page app-page--privacy">
      <header className="app-top-bar">
        <Link href="/app/" className="app-back-link">
          <Image
            src="/app/icon-512.png"
            alt=""
            width={512}
            height={512}
            loading="eager"
          />
          <span>Asir Tasks</span>
        </Link>
        <AppThemeToggle inline />
      </header>

      <main className="app-privacy-main">
        <h1 id="policy-title">Privacy Policy</h1>
          <p className="app-updated">Last updated December 24, 2026</p>

          <p>
            <strong>Asir Tasks</strong> (package{' '}
            <code>com.asiradnan.asirtasks</code>, along with the companion web
            client at <Link href="/">tasks.asiradnan.com</Link>) is built by
            Asir Adnan. The Android app works completely offline by default,
            includes no analytics or ads, and never sells or shares your
            personal data.
          </p>

          <h2>Offline-first operation</h2>
          <p>
            You can use Asir Tasks on Android without creating an account. While
            logged out, all tasks and preferences stay strictly on your device
            and the app makes no network requests.
          </p>

          <h2>Data stored on your device</h2>
          <ul>
            <li>
              <strong>Tasks:</strong> Task names, completion status, due dates,
              times, and generated UUIDs are stored locally in an on-device Room
              database.
            </li>
            <li>
              <strong>Preferences:</strong> Theme choice and last sync timestamp
              are stored locally in Android DataStore Preferences and are never
              sent to a server.
            </li>
            <li>
              <strong>Authentication tokens (when signed in):</strong> JWT
              access and refresh tokens are encrypted using Android Keystore
              (AES-256-GCM) and stored locally on your device. Your password is
              never stored by the app—it is sent once over HTTPS at login and
              discarded.
            </li>
          </ul>

          <h2>Optional cloud sync</h2>
          <p>
            If you choose to sign in, authentication is handled through{' '}
            <strong>accounts.asiradnan.com</strong> and your tasks sync over
            HTTPS with <strong>tasksbackend.asiradnan.com</strong> so they stay
            up to date across your Android devices and the web client. Sync
            transmits only task names, completion status, due dates, times, and
            randomly generated UUIDs. Logging out immediately clears stored
            tokens and local synced data from your device and stops background
            sync.
          </p>

          <h2>Device permissions</h2>
          <ul>
            <li>
              <strong>Internet (<code>INTERNET</code>):</strong> Used only to
              authenticate and sync tasks when you are signed in.
            </li>
            <li>
              <strong>
                Notifications (<code>POST_NOTIFICATIONS</code>, optional):
              </strong>{' '}
              Displays task reminders with inline Mark Done and Snooze actions.
            </li>
            <li>
              <strong>
                Exact alarms (<code>SCHEDULE_EXACT_ALARM</code>, optional):
              </strong>{' '}
              Delivers due-date reminders on time rather than delayed.
            </li>
            <li>
              <strong>
                Run at startup (<code>RECEIVE_BOOT_COMPLETED</code>):
              </strong>{' '}
              Reschedules local task reminders after your device restarts or
              your time zone changes.
            </li>
          </ul>
          <p>
            No access to camera, microphone, location, contacts, files, or SMS
            is requested.
          </p>

          <h2>Third-party services</h2>
          <p>
            Asir Tasks does not share your data with any third party for
            advertising, analytics, or tracking. The open-source libraries used
            in the app operate entirely on-device and do not transmit data
            independently.
          </p>

          <h2>Deleting your data</h2>
          <ul>
            <li>
              Deleting a task removes it locally and removes it from the sync
              server on the next sync.
            </li>
            <li>
              Clearing app data under Android{' '}
              <em>Settings &gt; Apps &gt; Asir Tasks &gt; Storage &gt; Clear Data</em>{' '}
              or uninstalling the app removes all local data from your device.
            </li>
            <li>
              To request permanent deletion of your account and all cloud-synced
              task data, email{' '}
              <a href="mailto:hello@asiradnan.com">hello@asiradnan.com</a>.
            </li>
          </ul>

          <h2>Children&apos;s privacy</h2>
          <p>
            Asir Tasks is not directed at children under 13, and we do not
            knowingly collect personal data from children.
          </p>

          <h2>Contact</h2>
          <p>
            Any updates to this policy will be posted on this page with an
            updated date. For questions or data deletion requests, email{' '}
            <a href="mailto:hello@asiradnan.com">hello@asiradnan.com</a>.
          </p>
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
                  href="https://github.com/asiradnan/asirtasks-android"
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
                <Link href="/app/">App Home</Link>
              </li>
            </ul>
          </div>
        </footer>
      </div>
  );
}
