import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { formatTime } from '@/lib/reminders';
import { fonts, radius, space, useTheme } from '@/lib/theme';

import { PressableScale, tap } from './motion';
import { Chip, Row } from './ui';

const PRESETS = [
  { label: 'Early', hour: 6, minute: 0 },
  { label: 'Morning', hour: 7, minute: 30 },
  { label: 'Midday', hour: 12, minute: 30 },
  { label: 'Evening', hour: 21, minute: 0 },
];

/** A time of day in 15-minute steps, with a few presets. No extra native picker needed. */
export function TimePicker({ hour, minute, onChange }: { hour: number; minute: number; onChange: (hour: number, minute: number) => void }) {
  const t = useTheme();
  const step = (delta: number) => {
    tap('select');
    const total = (((hour * 60 + minute + delta) % 1440) + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.md, borderRadius: radius.lg, backgroundColor: t.surfaceAlt }}>
        <StepButton icon="remove" label="15 minutes earlier" onPress={() => step(-15)} />
        <Text style={{ fontFamily: fonts.display, fontSize: 40, color: t.text }}>{formatTime(hour, minute)}</Text>
        <StepButton icon="add" label="15 minutes later" onPress={() => step(15)} />
      </View>
      <Row wrap>
        {PRESETS.map((p) => (
          <Chip key={p.label} label={`${p.label} · ${formatTime(p.hour, p.minute)}`} selected={p.hour === hour && p.minute === minute} onPress={() => onChange(p.hour, p.minute)} />
        ))}
      </Row>
    </View>
  );
}

function StepButton({ icon, label, onPress }: { icon: 'add' | 'remove'; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      scaleTo={0.9}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
      <Ionicons name={icon} size={22} color={t.primary} />
    </PressableScale>
  );
}
