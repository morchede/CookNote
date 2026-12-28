import { Alert, Switch, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useProfileStats } from '@/hooks/useProfileStats';
import { deleteAccount } from '@/store/deleteAccount';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { formatQuantity } from '@/utils/scaleQuantity';

export default function ProfileScreen() {
  const { theme, mode, toggleMode } = useTheme();
  const { colors, radius, spacing } = theme;
  const userId = useCurrentUserId();
  const name = useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId)?.name ?? '');
  const logout = useAuthStore((s) => s.logout);
  const simulateErrors = useSettingsStore((s) => s.simulateErrors);
  const setSimulateErrors = useSettingsStore((s) => s.setSimulateErrors);
  const stats = useProfileStats();

  const confirmLogout = () =>
    Alert.alert('Se déconnecter', 'Vous pourrez vous reconnecter avec votre email et votre mot de passe.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', onPress: logout },
    ]);

  const confirmDeleteAccount = () => {
    if (userId === null) return;
    Alert.alert(
      'Supprimer mon compte',
      'Votre compte et toutes vos données (favoris, recettes créées, courses, carnet, photos) seront supprimés définitivement.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => void deleteAccount(userId) },
      ],
    );
  };

  const statRows: { label: string; value: string }[] = [
    { label: 'Recettes favorites', value: String(stats.favorites) },
    { label: 'Recettes créées', value: String(stats.created) },
    { label: 'Plats réalisés', value: String(stats.cooked) },
    { label: 'Note moyenne', value: stats.averageRating === null ? '—' : `${formatQuantity(stats.averageRating)} / 5` },
  ];

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="title">{name}</Text>
        <Text color="textMuted">Votre profil CookNote</Text>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">Statistiques</Text>
        <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface }}>
          {statRows.map((row, index) => (
            <View
              key={row.label}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                padding: spacing.md,
                borderTopWidth: index === 0 ? 0 : 1,
                borderTopColor: colors.border,
              }}
            >
              <Text>{row.label}</Text>
              <Text variant="label" accessibilityLabel={`${row.label} : ${row.value}`}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">Réglages</Text>
        <SettingRow
          label="Thème sombre"
          value={mode === 'dark'}
          onValueChange={() => toggleMode()}
        />
        <SettingRow
          label="Simuler des erreurs"
          description="Une requête sur 3 échoue (démonstration des états d'erreur et de Réessayer)."
          value={simulateErrors}
          onValueChange={setSimulateErrors}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button title="Se déconnecter" onPress={confirmLogout} />
        <Button title="Supprimer mon compte" variant="ghost" onPress={confirmDeleteAccount} />
      </View>
    </View>
  );
}

function SettingRow({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
      <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        {description ? (
          <Text variant="caption" color="textMuted">
            {description}
          </Text>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.background}
      />
    </View>
  );
}
