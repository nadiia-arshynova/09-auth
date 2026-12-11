'use client';

import { useSyncExternalStore } from 'react';
import type { ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import { createNote } from '@/lib/api/clientApi';
import { initialDraft, useNoteDraftStore } from '@/lib/store/noteStore';
import { NOTE_TAGS } from '@/types/note';
import type { NewNote, NoteTag } from '@/types/note';
import css from './NoteForm.module.css';

type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const subscribe = () => () => {};

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { draft, setDraft, clearDraft } = useNoteDraftStore();

  // На сервері localStorage недоступний, тому під час гідратації показуємо
  // initialDraft, а одразу після неї — збережену чернетку (key перемонтовує форму).
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const values = isClient ? draft : initialDraft;

  const { mutate, isPending } = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      clearDraft();
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      router.push('/notes/filter/all');
    },
    onError: () => {
      toast.error('Failed to create the note. Please try again.');
    },
  });

  const handleChange = (event: ChangeEvent<FieldElement>) => {
    const { name, value } = event.target;
    setDraft({ [name]: value });
  };

  const handleSubmit = (formData: FormData) => {
    const note: NewNote = {
      title: String(formData.get('title') ?? '').trim(),
      content: String(formData.get('content') ?? ''),
      tag: formData.get('tag') as NoteTag,
    };
    mutate(note);
  };

  const handleCancel = () => router.back();

  return (
    <>
      <form
        key={isClient ? 'draft' : 'initial'}
        className={css.form}
        action={handleSubmit}
      >
        <div className={css.formGroup}>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            name="title"
            className={css.input}
            defaultValue={values.title}
            onChange={handleChange}
            required
            minLength={3}
            maxLength={50}
          />
        </div>

        <div className={css.formGroup}>
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            rows={8}
            className={css.textarea}
            defaultValue={values.content}
            onChange={handleChange}
            maxLength={500}
          />
        </div>

        <div className={css.formGroup}>
          <label htmlFor="tag">Tag</label>
          <select
            id="tag"
            name="tag"
            className={css.select}
            defaultValue={values.tag}
            onChange={handleChange}
            required
          >
            {NOTE_TAGS.map(tag => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>

        <div className={css.actions}>
          <button
            type="button"
            className={css.cancelButton}
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={css.submitButton}
            disabled={isPending}
          >
            Create note
          </button>
        </div>
      </form>

      <Toaster position="top-right" />
    </>
  );
}
