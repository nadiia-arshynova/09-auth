import type { Metadata } from 'next';
import { OG_IMAGE, SITE_URL } from '@/lib/constants';
import css from './Home.module.css';

const TITLE = '404 - Page not found | NoteHub';
const DESCRIPTION = 'Sorry, the page you are looking for does not exist.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/404`,
    images: [OG_IMAGE],
  },
};

export default function NotFound() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>404 - Page not found</h1>
        <p className={css.description}>{DESCRIPTION}</p>
      </div>
    </main>
  );
}
