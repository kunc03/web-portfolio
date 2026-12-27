import React from 'react';
import { useFormStatus } from 'react-dom';
import { FaPaperPlane } from 'react-icons/fa';

type SubmitBtnProps = {
  disabled?: boolean;
};

export default function SubmitBtn({ disabled }: SubmitBtnProps) {
  const { pending } = useFormStatus();
  const isDisabled = pending || disabled;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      className="group flex items-center justify-center gap-2 h-[2.9rem] w-full sm:w-auto sm:px-7 bg-gray-900 text-white text-sm font-semibold outline-none rounded-full transition-all focus:scale-105 hover:scale-105 hover:bg-gray-950 active:scale-100 disabled:scale-100 disabled:opacity-55 disabled:cursor-not-allowed dark:bg-white dark:text-gray-950 dark:hover:bg-gray-100 shadow-sm"
    >
      {pending ? (
        <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white "></div>
      ) : (
        <>
          Submit <FaPaperPlane className="text-xs opacity-70 transition-all group-hover:translate-x-1 group-hover:-translate-y-1" />{' '}
        </>
      )}
    </button>
  );
}
