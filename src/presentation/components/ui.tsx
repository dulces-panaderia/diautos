import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { colors, radius, space, touch } from '../theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const inner = <View style={s.screenInner}>{children}</View>;
  return scroll ? (
    <ScrollView style={s.screen} contentContainerStyle={s.screenContent} keyboardShouldPersistTaps="handled">
      {inner}
    </ScrollView>
  ) : (
    <View style={[s.screen, s.screenContent]}>{inner}</View>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={s.h1}>{children}</Text>;
}
export function H2({ children }: { children: ReactNode }) {
  return <Text style={s.h2}>{children}</Text>;
}
export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: any }) {
  return <Text style={[s.body, muted && { color: colors.steel }, style]}>{children}</Text>;
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.card, style, pressed && { opacity: 0.7 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

type BtnProps = { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean; loading?: boolean; small?: boolean };
export function Button({ title, onPress, variant = 'primary', disabled, loading, small }: BtnProps) {
  const bg = variant === 'primary' ? colors.amber : variant === 'danger' ? colors.dangerSolid : colors.surface;
  const fg = variant === 'danger' ? '#fff' : variant === 'primary' ? colors.onAmber : colors.ink;
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, minHeight: small ? 40 : touch, borderColor: variant === 'secondary' ? colors.steel : bg },
        off && { opacity: 0.5 },
        pressed && { opacity: 0.8 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg, fontSize: small ? 14 : 16 }]}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.placeholder} {...props} style={[s.input, props.style]} />
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[s.chip, selected && { backgroundColor: colors.amber, borderColor: colors.amber }]}
    >
      <Text style={[s.chipText, selected && { color: colors.onAmber }]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'ok' | 'warn' | 'danger' }) {
  const map = {
    neutral: { bg: colors.raised, fg: colors.steel },
    ok: { bg: colors.okSoft, fg: colors.ok },
    warn: { bg: colors.amberSoft, fg: colors.amberText },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
  }[tone];
  return (
    <View style={[s.badge, { backgroundColor: map.bg }]}>
      <Text style={{ color: map.fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

/** Medidor de 20 segmentos, como una barra de tablero: cada segmento vale 5 %. */
export function Gauge({ value, strong }: { value: number; strong?: boolean }) {
  const filled = Math.round(value / 5);
  return (
    <View accessibilityLabel={`Probabilidad ${value} por ciento`} style={{ flexDirection: 'row', gap: 2, height: 14 }}>
      {Array.from({ length: 20 }).map((_, i) => (
        <View key={i} style={{ flex: 1, borderRadius: 2, backgroundColor: i < filled ? (strong ? colors.amber : colors.steel) : colors.line }} />
      ))}
    </View>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <View style={s.error}>
      <Text style={{ color: colors.danger, fontWeight: '600' }}>{children}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ padding: space.xl, alignItems: 'center' }}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <View style={{ padding: space.xl, alignItems: 'center' }}>
      <Text style={{ color: colors.steel, textAlign: 'center' }}>{children}</Text>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm }, style]}>{children}</View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenContent: { padding: space.lg, alignItems: 'center', flexGrow: 1 },
  screenInner: { width: '100%', maxWidth: 720, gap: space.md },
  h1: { fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { fontSize: 16, lineHeight: 23, color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space.lg, borderWidth: 1, borderColor: colors.line, gap: space.sm },
  btn: { borderRadius: radius.md, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  btnText: { fontWeight: '800' },
  label: { fontSize: 14, fontWeight: '600', color: colors.steel, marginBottom: 6 },
  input: { minHeight: touch, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: 16, backgroundColor: colors.surface, color: colors.ink },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, justifyContent: 'center' },
  chipText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  error: { backgroundColor: colors.dangerSoft, padding: space.md, borderRadius: radius.sm },
});
