import { useState } from 'react';

import { Body, Button, ErrorText, Field, Screen } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SignUp() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signUp(email.trim(), password, name.trim() || undefined);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Body muted>Your prayer journal and saved verses stay with your account, on any phone you sign in on.</Body>
      <Field label="First name (optional)" value={name} onChangeText={setName} autoComplete="name" textContentType="givenName" />
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
      <Body muted>At least 8 characters. We’ll email you a link to confirm your address.</Body>
      <ErrorText message={error} />
      <Button title="Create account" loading={busy} disabled={!email || password.length < 8} onPress={submit} />
    </Screen>
  );
}
