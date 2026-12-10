import { ApiError, errorMessage } from '@/lib/api';

import { Button, Empty } from './ui';

/** What to show when a load fails. The server says "bible_loading" for the minute after its first start. */
export function LoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const loading = error instanceof ApiError && error.code === 'bible_loading';
  return (
    <Empty
      icon={loading ? 'hourglass-outline' : 'cloud-offline-outline'}
      title={loading ? 'Opening the scrolls' : 'Couldn’t load this'}
      body={loading ? 'The Bible text is still loading on the server. It takes about a minute the first time.' : errorMessage(error)}
      action={onRetry ? <Button title="Try again" variant="secondary" small onPress={onRetry} /> : undefined}
    />
  );
}
