import { useState } from 'react';

import { Body, Button, ErrorText, Field, Screen } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (!sent) {
    return (
      <Screen>
        <Body>Enter your email and we’ll send you a 6-digit code.</Body>
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <ErrorText message={error} />
        <Button
          title="Send code"
          loading={busy}
          disabled={!email}
          onPress={() =>
            run(async () => {
              await api('/auth/forgot-password', { body: { email: email.trim() }, auth: false });
              setSent(true);
            })
          }
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Body>If {email.trim()} has an account, a code is on its way. It works for 15 minutes.</Body>
      <Field label="Code" value={code} onChangeText={setCode} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} />
      <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
      <ErrorText message={error} />
      <Button title="Set new password" loading={busy} disabled={code.length !== 6 || password.length < 8} onPress={() => run(() => resetPassword(email.trim(), code, password))} />
      <Button title="Send a new code" variant="secondary" onPress={() => setSent(false)} />
    </Screen>
  );
}
