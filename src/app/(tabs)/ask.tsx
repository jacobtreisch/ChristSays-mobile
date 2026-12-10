import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { PassageCard } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { TabScreen } from '@/components/tab-screen';
import { Body, Empty, SearchField, SectionHeader, type IconName } from '@/components/ui';
import { useAsk, useTopics } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { Topic } from '@/lib/types';

/**
 * Ask the Gospels: type what's on your heart, read what Jesus said. This is a search of the red letters
 * (Postgres full-text search plus a hand-picked list per topic), not an AI, so every answer is Scripture itself.
 */
export default function Ask() {
  const t = useTheme();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<string | null>(null);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const id = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(id);
  }, [text]);

  const topics = useTopics();
  const active = query.length >= 2 ? query : '';
  const ask = useAsk(active, active ? null : topic);
  const showing = !!active || !!topic;
  const data = showing ? ask.data : undefined;
  const heading = data?.topic?.heading;

  return (
    <TabScreen title="Ask">
      <SearchField
        value={text}
        onChangeText={(v) => {
          setText(v);
          if (v) setTopic(null);
        }}
        placeholder="I’m worried about…"
      />

      {!showing ? (
        <>
          <Reveal style={{ gap: space.sm }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: t.text }}>What’s on your heart?</Text>
            <Body muted>Type it in your own words, or pick one below. You’ll get the words of Jesus from the Gospels, nothing made up.</Body>
          </Reveal>
          {topics.data ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {topics.data.map((tp, i) => (
                <Reveal key={tp.slug} index={Math.min(i, 8)} style={{ width: '48.5%' }}>
                  <TopicTile topic={tp} onPress={() => setTopic(tp.slug)} />
                </Reveal>
              ))}
            </View>
          ) : topics.error ? (
            <LoadError error={topics.error} onRetry={() => void topics.refetch()} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} width="48.5%" height={64} />
              ))}
            </View>
          )}
        </>
      ) : null}

      {showing && topic && !active ? (
        <PressableScale onPress={() => setTopic(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={15} color={t.primary} />
          <Text style={{ color: t.primary, fontWeight: '600' }}>All topics</Text>
        </PressableScale>
      ) : null}

      {showing && ask.error && !data ? <LoadError error={ask.error} onRetry={() => void ask.refetch()} /> : null}
      {showing && !data && !ask.error ? (
        <View style={{ gap: space.md }}>
          <Skeleton width="70%" height={28} />
          <Skeleton width="100%" height={150} />
          <Skeleton width="100%" height={150} />
        </View>
      ) : null}

      {data ? (
        <View style={{ gap: space.lg, opacity: ask.isFetching && ask.isPlaceholderData ? 0.55 : 1 }}>
          {heading ? (
            <Reveal style={{ gap: space.xs }}>
              <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 }}>{data.topic?.name.toUpperCase()}</Text>
              <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: t.text }}>{heading}</Text>
            </Reveal>
          ) : null}
          {!data.bibleLoaded ? (
            <Empty icon="hourglass-outline" title="Opening the scrolls" body="The Bible text is still loading on the server. It takes about a minute the first time." />
          ) : data.passages.length === 0 ? (
            <Empty
              icon="search-outline"
              title="Nothing matched those words"
              body="Try saying it another way, like “afraid of the future” or “can’t forgive my brother”, or pick a topic."
            />
          ) : (
            data.passages.map((p, i) => (
              <Reveal key={p.verseId} index={Math.min(i, 6)}>
                <PassageCard passage={p} />
              </Reveal>
            ))
          )}
          {data.moreWords.length > 0 ? (
            <>
              <SectionHeader title="More words of Jesus" subtitle="Where the words you typed appear in the red letters" />
              {data.moreWords.map((p) => (
                <PassageCard key={p.verseId} passage={p} size={18} />
              ))}
            </>
          ) : null}
        </View>
      ) : null}
    </TabScreen>
  );
}

function TopicTile({ topic, onPress }: { topic: Topic; onPress: () => void }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      haptic
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 64, paddingHorizontal: space.md, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
        shadow(t, 1),
      ]}>
      <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: t.chip }}>
        <Ionicons name={`${topic.icon}-outline` as IconName} size={17} color={t.primary} />
      </View>
      <Text style={{ flex: 1, color: t.text, fontSize: 15, fontWeight: '600' }} numberOfLines={2}>
        {topic.name}
      </Text>
    </PressableScale>
  );
}
