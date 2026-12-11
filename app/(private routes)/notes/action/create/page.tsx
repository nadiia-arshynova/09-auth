import type { Metadata } from 'next';
import NoteForm from '@/components/NoteForm/NoteForm';
import { OG_IMAGE, SITE_URL } from '@/lib/constants';
import css from './CreateNote.module.css';

const TITLE = 'Create note | NoteHub';
const DESCRIPTION =
  'Create a new note in NoteHub. Your draft is saved automatically.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/notes/action/create`,
    images: [OG_IMAGE],
  },
};

export default function CreateNote() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>Create note</h1>
        <NoteForm />
      </div>
    </main>
  );
}
