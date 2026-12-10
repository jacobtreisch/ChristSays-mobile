import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { tap } from '@/components/motion';
import { PrayerForm } from '@/components/prayer-form';
import { Button, ErrorText, Screen } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useCreatePrayer } from '@/lib/queries';
import { fonts, radius, useTheme } from '@/lib/theme';
import type { PrayerCategory } from '@/lib/types';

/** A new prayer. Opened from a verse, the verse is kept with it. */
export default function NewPrayer() {
  const t = useTheme();
  const params = useLocalSearchParams<{ verseId?: string; reference?: string }>();
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState<PrayerCategory>('family');
  const create = useCreatePrayer();
  const verseId = params.verseId ? Number(params.verseId) : null;

  const save = async () => {
    try {
      await create.mutateAsync({ title: title.trim(), details: details.trim() || null, category, verseId });
      tap('success');
      router.back();
    } catch {
      // Shown below from the mutation's error.
    }
  };

  return (
    <Screen>
      {params.reference ? (
        <View style={{ flexDirection: 'row', alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.accentSoft }}>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 15, color: t.accent }}>With {params.reference}</Text>
        </View>
      ) : null}
      <PrayerForm title={title} details={details} category={category} onTitle={setTitle} onDetails={setDetails} onCategory={setCategory} autoFocus />
      <ErrorText message={create.error ? errorMessage(create.error) : null} />
      <Button title="Save prayer" loading={create.isPending} disabled={title.trim().length === 0} onPress={save} />
    </Screen>
  );
}
