import { useEffect } from 'react';

export function useDocumentTitle(pageTitle: string) {
  useEffect(() => {
    document.title = `BookNook | ${pageTitle}`;
  }, [pageTitle]);
}
