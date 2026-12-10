import { router } from 'expo-router';
import { useState } from 'react';

import { Body, Button, ErrorText, Field, Screen } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { User } from '@/lib/types';

export default function EditProfile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.displayName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      setUser(await api<User>('/me', { method: 'PATCH', body: { displayName: name.trim() } }));
      router.back();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Field label="Your name" value={name} onChangeText={setName} autoCapitalize="words" autoFocus maxLength={60} textContentType="givenName" />
      <Body muted>Used to greet you on the Today page. Only you see it.</Body>
      <ErrorText message={error} />
      <Button title="Save" onPress={save} loading={busy} disabled={name.trim().length === 0} />
    </Screen>
  );
}
