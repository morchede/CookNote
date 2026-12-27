import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import Text from './Text';

type Props = Omit<TextInputProps, 'secureTextEntry' | 'style'> & {
  label: string;
  /** Message affiché sous le champ ; le champ passe en rouge. */
  error?: string | null;
  /** Champ mot de passe, avec bouton Afficher / Masquer. */
  password?: boolean;
};

export default function Input({ label, error = null, password = false, ...inputProps }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const [visible, setVisible] = useState(false);

  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="label">{label}</Text>
      <View
        style={[
          styles.field,
          { borderColor: error ? colors.error : colors.border, borderRadius: radius.md, backgroundColor: colors.surface },
        ]}
      >
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          secureTextEntry={password && !visible}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text, fontSize: theme.typography.body.fontSize }]}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
          >
            <Text variant="label" color="primary">
              {visible ? 'Masquer' : 'Afficher'}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text variant="caption" color="error" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 12, minHeight: 48 },
  input: { flex: 1, paddingVertical: 10 },
});
