import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ActionSheetIOS, Alert, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { errorMessage } from '@/lib/api';
import { ago } from '@/lib/dates';
import { useBlockAuthor, useDeleteWallPost, usePraying } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';
import type { WallPost } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { SmallCaps } from './ornament';

/**
 * A prayer request on the wall, set like a note pinned in a church: the request in the book face, who asked
 * (or "Anonymous") in italics, and a "Praying" button with how many are praying. No comments, on purpose.
 */
export function WallPostCard({ post }: { post: WallPost }) {
  const t = useTheme();
  const praying = usePraying();
  const on = post.iPrayed;
  return (
    <View style={{ gap: space.md, paddingVertical: space.xl, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }}>
      {post.hidden ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="eye-off-outline" size={14} color={t.danger} />
          <SmallCaps color={t.danger}>Hidden after reports</SmallCaps>
        </View>
      ) : null}
      <Text style={{ fontFamily: fonts.body, fontSize: 19, lineHeight: 28, color: t.text }}>{post.body}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 16, color: t.textMuted }} numberOfLines={1}>
            {post.isMine ? 'You' : (post.authorName ?? 'Anonymous')}
            {post.isMine && post.anonymous ? ', anonymously' : ''} · {ago(post.createdAt)}
          </Text>
        </View>
        <PressableScale
          haptic={false}
          scaleTo={0.92}
          accessibilityRole="button"
          accessibilityState={{ selected: on }}
          accessibilityLabel={on ? `You're praying. ${post.prayingCount} praying. Tap to undo.` : `Praying. ${post.prayingCount} praying.`}
          onPress={() => {
            tap(on ? 'light' : 'success');
            praying.mutate({ post, praying: !on });
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            height: 36,
            paddingHorizontal: 14,
            borderRadius: 18,
            backgroundColor: on ? t.accentSoft : 'transparent',
            borderWidth: on ? 0 : StyleSheet.hairlineWidth * 2,
            borderColor: t.border,
          }}>
          {on ? (
            <Animated.View entering={ZoomIn.springify().damping(12)}>
              <Ionicons name="flame" size={15} color={t.accent} />
            </Animated.View>
          ) : (
            <Ionicons name="flame-outline" size={15} color={t.text} />
          )}
          <Text style={{ fontSize: 14, fontWeight: '600', color: on ? t.accent : t.text }}>Praying</Text>
          {post.prayingCount > 0 ? <Text style={{ fontSize: 13, fontWeight: '600', color: on ? t.accent : t.textMuted }}>{post.prayingCount}</Text> : null}
        </PressableScale>
        <PostMenu post={post} />
      </View>
    </View>
  );
}

/** The "…" on a post: report or block on someone else's, delete on your own. */
function PostMenu({ post }: { post: WallPost }) {
  const t = useTheme();
  const remove = useDeleteWallPost();
  const block = useBlockAuthor();

  const report = () => router.push({ pathname: '/wall/report', params: { id: post.postId } });

  const confirmBlock = () =>
    Alert.alert(
      post.authorName ? `Block ${post.authorName}?` : 'Block this person?',
      'You won’t see their prayer requests, and they won’t see yours. You can undo this from your page.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () => block.mutate(post.postId, { onError: (e) => Alert.alert('Couldn’t block', errorMessage(e)) }),
        },
      ],
    );

  const confirmDelete = () =>
    Alert.alert('Take down your request?', 'It will be removed from the prayer wall.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => remove.mutate(post.postId, { onError: (e) => Alert.alert('Couldn’t delete', errorMessage(e)) }),
      },
    ]);

  const open = () => {
    if (post.isMine) {
      if (Platform.OS === 'ios') {
        ActionSheetIOS.showActionSheetWithOptions({ options: ['Delete my request', 'Cancel'], destructiveButtonIndex: 0, cancelButtonIndex: 1 }, (i) => {
          if (i === 0) confirmDelete();
        });
      } else confirmDelete();
      return;
    }
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options: ['Report this request', post.authorName ? `Block ${post.authorName}` : 'Block this person', 'Cancel'], destructiveButtonIndex: [0, 1], cancelButtonIndex: 2 },
        (i) => {
          if (i === 0) report();
          if (i === 1) confirmBlock();
        },
      );
    } else {
      Alert.alert('This prayer request', undefined, [
        { text: 'Report', onPress: report },
        { text: 'Block', onPress: confirmBlock },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  return (
    <PressableScale onPress={open} hitSlop={10} scaleTo={0.85} accessibilityRole="button" accessibilityLabel={post.isMine ? 'Options for your request' : 'Report or block'}>
      <Ionicons name="ellipsis-horizontal" size={19} color={t.textMuted} />
    </PressableScale>
  );
}
