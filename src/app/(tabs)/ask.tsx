import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Ornament, SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { PassageCard } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { Chip, Empty, SearchField, SectionHeader, type IconName } from '@/components/ui';
import { useAsk, useTopics } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';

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
    <Page eyebrow="Ask the Gospels" title="What’s on your heart?" subtitle="Say it in your own words. You’ll hear what Jesus said, and nothing made up.">
      <SearchField
        value={text}
        onChangeText={(v) => {
          setText(v);
          if (v) setTopic(null);
        }}
        placeholder="I’m worried about…"
      />

      {!showing ? (
        <View style={{ gap: space.lg }}>
          <SectionHeader title="Or begin with" />
          {topics.data ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {topics.data.map((tp, i) => (
                <Reveal key={tp.slug} index={Math.min(i, 10)}>
                  <Chip label={tp.name} icon={`${tp.icon}-outline` as IconName} onPress={() => setTopic(tp.slug)} />
                </Reveal>
              ))}
            </View>
          ) : topics.error ? (
            <LoadError error={topics.error} onRetry={() => void topics.refetch()} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {[110, 90, 130, 100, 80, 120, 95, 115].map((w, i) => (
                <Skeleton key={i} width={w} height={38} round />
              ))}
            </View>
          )}
        </View>
      ) : null}

      {showing && topic && !active ? (
        <PressableScale onPress={() => setTopic(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginBottom: -space.lg }}>
          <Ionicons name="chevron-back" size={15} color={t.accent} />
          <Text style={{ color: t.accent, fontFamily: fonts.bodyItalic, fontSize: 17 }}>All topics</Text>
        </PressableScale>
      ) : null}

      {showing && ask.error && !data ? <LoadError error={ask.error} onRetry={() => void ask.refetch()} /> : null}
      {showing && !data && !ask.error ? (
        <View style={{ gap: space.lg }}>
          <Skeleton width="60%" height={24} style={{ alignSelf: 'center' }} />
          <Skeleton width="100%" height={130} />
          <Skeleton width="100%" height={130} />
        </View>
      ) : null}

      {data ? (
        <View style={{ gap: space.xxl, opacity: ask.isFetching && ask.isPlaceholderData ? 0.55 : 1 }}>
          {heading ? (
            <Reveal style={{ alignItems: 'center', gap: space.sm }}>
              <SmallCaps center color={t.accent}>
                {data.topic?.name}
              </SmallCaps>
              <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 28, lineHeight: 34, color: t.text, textAlign: 'center' }}>{heading}</Text>
              <Ornament width={90} style={{ marginTop: space.xs }} />
            </Reveal>
          ) : null}
          {!data.bibleLoaded ? (
            <Empty title="Opening the scrolls" body="The Bible text is still loading on the server. It takes about a minute the first time." />
          ) : data.passages.length === 0 ? (
            <Empty title="Nothing matched those words" body="Try saying it another way, like “afraid of the future” or “can’t forgive my brother”, or begin with a topic." />
          ) : (
            data.passages.map((p, i) => (
              <Reveal key={p.verseId} index={Math.min(i, 6)}>
                <PassageCard passage={p} />
              </Reveal>
            ))
          )}
          {data.moreWords.length > 0 ? (
            <View style={{ gap: space.xl }}>
              <SectionHeader title="More words of Jesus" subtitle="Where the words you typed appear in the red letters" />
              {data.moreWords.map((p) => (
                <PassageCard key={p.verseId} passage={p} size={18} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </Page>
  );
}
