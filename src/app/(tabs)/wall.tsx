import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Reveal, Skeleton } from '@/components/motion';
import { Page } from '@/components/page';
import { LoadError } from '@/components/states';
import { Button, Empty, IconButton, Segmented } from '@/components/ui';
import { WallPostCard } from '@/components/wall';
import { useWall } from '@/lib/queries';
import { space } from '@/lib/theme';

/**
 * The prayer wall: short prayer requests from everyone on Christ Says, and a "Praying" button on each.
 * There are no comments, so it stays a place to pray, not to argue.
 */
export default function Wall() {
  const [view, setView] = useState<'all' | 'mine'>('all');
  const wall = useWall(view === 'mine');
  const posts = wall.data?.pages.flat() ?? [];
  const add = () => router.push('/wall/new');

  return (
    <Page
      eyebrow="Pray for one another"
      title="Prayer Wall"
      subtitle="Share what you’d like prayer for. When you’ve prayed for someone, tap Praying so they know."
      left={<View style={{ width: 42 }} />}
      right={<IconButton icon="add" label="Ask for prayer" onPress={add} />}
      refreshing={wall.isRefetching && !wall.isFetchingNextPage}
      onRefresh={() => void wall.refetch()}>
      <View>
        <Segmented
          options={[
            { key: 'all', label: 'Everyone' },
            { key: 'mine', label: 'Mine' },
          ]}
          value={view}
          onChange={setView}
        />
        {wall.data ? (
          posts.length === 0 ? (
            <View style={{ paddingTop: space.xl }}>
              {view === 'all' ? (
                <Empty
                  title="The wall is quiet"
                  body="Be the first to ask for prayer. You can post with your first name or anonymously."
                  action={<Button title="Ask for prayer" icon="add" small onPress={add} />}
                />
              ) : (
                <Empty
                  title="Nothing from you yet"
                  body="When you ask for prayer, your requests show here with how many people are praying."
                  action={<Button title="Ask for prayer" icon="add" small onPress={add} />}
                />
              )}
            </View>
          ) : (
            <View>
              {posts.map((p, i) => (
                <Reveal key={p.postId} index={Math.min(i, 8)}>
                  <WallPostCard post={p} />
                </Reveal>
              ))}
              {wall.hasNextPage ? (
                <Button
                  title="Show earlier requests"
                  variant="ghost"
                  small
                  loading={wall.isFetchingNextPage}
                  onPress={() => void wall.fetchNextPage()}
                  style={{ alignSelf: 'center', marginTop: space.lg }}
                />
              ) : null}
            </View>
          )
        ) : wall.error ? (
          <View style={{ paddingTop: space.lg }}>
            <LoadError error={wall.error} onRetry={() => void wall.refetch()} />
          </View>
        ) : (
          <View style={{ gap: space.lg, paddingTop: space.xl }}>
            <Skeleton width="100%" height={96} />
            <Skeleton width="100%" height={96} />
            <Skeleton width="100%" height={96} />
          </View>
        )}
      </View>
    </Page>
  );
}
