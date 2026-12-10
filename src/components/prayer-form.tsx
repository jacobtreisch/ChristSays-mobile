import { Text, TextInput, View } from 'react-native';

import { categoryStyle, fonts, radius, space, useTheme } from '@/lib/theme';
import type { PrayerCategory } from '@/lib/types';

import { CATEGORIES } from './prayer';
import { Chip, Row, type IconName } from './ui';

/** Title, details and a category: shared by "New prayer" and editing a prayer. */
export function PrayerForm({
  title,
  details,
  category,
  onTitle,
  onDetails,
  onCategory,
  autoFocus,
}: {
  title: string;
  details: string;
  category: PrayerCategory;
  onTitle: (v: string) => void;
  onDetails: (v: string) => void;
  onCategory: (c: PrayerCategory) => void;
  autoFocus?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: space.lg }}>
      <TextInput
        value={title}
        onChangeText={onTitle}
        placeholder="Who or what are you praying for?"
        placeholderTextColor={t.textFaint}
        autoFocus={autoFocus}
        maxLength={140}
        multiline
        style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: t.text, paddingVertical: space.sm }}
      />
      <TextInput
        value={details}
        onChangeText={onDetails}
        placeholder="Anything you want to remember (optional)"
        placeholderTextColor={t.textFaint}
        multiline
        maxLength={4000}
        style={{ minHeight: 120, fontSize: 16, lineHeight: 23, color: t.text, padding: space.md, borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, textAlignVertical: 'top' }}
      />
      <View style={{ gap: space.sm }}>
        <Text style={{ color: t.textMuted, fontSize: 13, fontWeight: '600' }}>Category</Text>
        <Row wrap>
          {CATEGORIES.map((c) => (
            <Chip key={c} label={categoryStyle[c].label} icon={categoryStyle[c].icon as IconName} selected={category === c} onPress={() => onCategory(c)} />
          ))}
        </Row>
      </View>
    </View>
  );
}
