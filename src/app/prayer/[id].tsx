import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';

import { Reveal, Skeleton, tap } from '@/components/motion';
import { Ornament, SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { CategoryLabel, prayedToday, when } from '@/components/prayer';
import { PrayerForm } from '@/components/prayer-form';
import { PassageCard } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { Body, Button, Card, ErrorText, Heading } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useAnswered, useDeletePrayer, usePrayed, usePrayer, useUpdatePrayer } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';
import type { Prayer, PrayerCategory } from '@/lib/types';

export default function PrayerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: prayer, error, refetch } = usePrayer(id);
  const [editing, setEditing] = useState(false);

  if (!prayer) {
    return (
      <Page tab={false} top={<Skeleton width="70%" height={36} style={{ alignSelf: 'center' }} />}>
        {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Skeleton width="100%" height={160} />}
      </Page>
    );
  }
  return editing ? <EditPrayer prayer={prayer} onDone={() => setEditing(false)} /> : <ViewPrayer prayer={prayer} onEdit={() => setEditing(true)} />;
}

function ViewPrayer({ prayer, onEdit }: { prayer: Prayer; onEdit: () => void }) {
  const t = useTheme();
  const prayed = usePrayed();
  const answered = useAnswered(prayer.prayerId);
  const remove = useDeletePrayer();
  const [answering, setAnswering] = useState(false);
  const [note, setNote] = useState('');
  const isAnswered = !!prayer.answeredAt;
  const done = prayedToday(prayer);
  const failure = prayed.error ?? answered.error ?? remove.error;

  const confirmDelete = () =>
    Alert.alert('Delete this prayer?', 'It will be gone from your journal for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => remove.mutate(prayer.prayerId, { onSuccess: () => router.back() }),
      },
    ]);

  return (
    <Page
      tab={false}
      top={
        <View style={{ alignItems: 'center', gap: space.sm }}>
          <Stack.Screen options={{ headerRight: () => <Ionicons name="create-outline" size={22} color={t.text} onPress={onEdit} accessibilityLabel="Edit prayer" /> }} />
          <CategoryLabel category={prayer.category} />
          <Text style={{ fontFamily: fonts.display, fontSize: 36, lineHeight: 40, color: t.text, textAlign: 'center' }}>{prayer.title}</Text>
          <Text style={{ fontFamily: fonts.bodyItalic, color: t.textMuted, fontSize: 16, textAlign: 'center' }}>
            {isAnswered
              ? `Answered ${when(prayer.answeredAt!)}`
              : prayer.prayedCount > 0
                ? `Prayed ${prayer.prayedCount} ${prayer.prayedCount === 1 ? 'time' : 'times'}, last ${when(prayer.lastPrayedAt!)}`
                : `Written ${when(prayer.createdAt)}`}
          </Text>
          <Ornament width={100} style={{ marginTop: space.sm }} />
        </View>
      }>
      {isAnswered ? (
        <Reveal>
          <View style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.lg, paddingHorizontal: space.xl, borderRadius: radius.sm, backgroundColor: t.accentSoft }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="sparkles-outline" size={15} color={t.accent} />
              <SmallCaps color={t.accent}>Answered</SmallCaps>
            </View>
            <Text style={{ fontFamily: fonts.italic, fontSize: 23, lineHeight: 30, color: t.text, textAlign: 'center' }}>{prayer.answerNote || 'Thank you, Lord.'}</Text>
          </View>
        </Reveal>
      ) : null}

      {prayer.details ? (
        <Reveal index={1}>
          <Body style={{ fontSize: 19, lineHeight: 30 }}>{prayer.details}</Body>
        </Reveal>
      ) : null}

      {prayer.verse ? (
        <Reveal index={2}>
          <PassageCard passage={prayer.verse} size={18} />
        </Reveal>
      ) : null}

      {!isAnswered ? (
        <Reveal index={3} style={{ gap: space.md }}>
          <Button
            title={done ? 'Prayed today' : 'I prayed for this'}
            icon={done ? 'checkmark' : 'hand-left-outline'}
            disabled={done}
            loading={prayed.isPending}
            onPress={() => {
              tap('success');
              prayed.mutate(prayer.prayerId);
            }}
          />
          {answering ? (
            <Card>
              <Heading>How did God answer?</Heading>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="A few words to remember it by (optional)"
                placeholderTextColor={t.textFaint}
                multiline
                maxLength={2000}
                autoFocus
                style={{ minHeight: 90, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: t.text, textAlignVertical: 'top' }}
              />
              <Button
                title="Mark answered"
                icon="sparkles"
                loading={answered.isPending}
                onPress={() =>
                  answered.mutate(
                    { answered: true, note: note.trim() || null },
                    {
                      onSuccess: () => {
                        tap('success');
                        setAnswering(false);
                      },
                    },
                  )
                }
              />
              <Button title="Cancel" variant="ghost" small onPress={() => setAnswering(false)} />
            </Card>
          ) : (
            <Button title="Mark as answered" icon="sparkles-outline" variant="secondary" onPress={() => setAnswering(true)} />
          )}
        </Reveal>
      ) : (
        <Button title="Move back to praying" variant="secondary" loading={answered.isPending} onPress={() => answered.mutate({ answered: false })} />
      )}

      <ErrorText message={failure ? errorMessage(failure) : null} />
      <Button title="Delete prayer" variant="ghost" small onPress={confirmDelete} />
    </Page>
  );
}

function EditPrayer({ prayer, onDone }: { prayer: Prayer; onDone: () => void }) {
  const update = useUpdatePrayer(prayer.prayerId);
  const [title, setTitle] = useState(prayer.title);
  const [details, setDetails] = useState(prayer.details ?? '');
  const [category, setCategory] = useState<PrayerCategory>(prayer.category);
  return (
    <Page tab={false} title="Edit prayer">
      <Stack.Screen options={{ headerRight: () => null }} />
      <PrayerForm title={title} details={details} category={category} onTitle={setTitle} onDetails={setDetails} onCategory={setCategory} />
      <ErrorText message={update.error ? errorMessage(update.error) : null} />
      <Button
        title="Save"
        loading={update.isPending}
        disabled={title.trim().length === 0}
        onPress={() => update.mutate({ title: title.trim(), details: details.trim(), category }, { onSuccess: onDone })}
      />
      <Button title="Cancel" variant="ghost" small onPress={onDone} />
    </Page>
  );
}
