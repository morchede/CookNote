import { useState } from 'react';
import { View } from 'react-native';
import { Button, Input, Text } from '@/components/atoms';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  /** Appelé quand on touche « Créer un compte » (branché par la navigation). */
  onGoToRegister?: () => void;
};

export default function LoginScreen({ onGoToRegister }: Props) {
  const { theme } = useTheme();
  const login = useAuthStore((s) => s.login);
  const status = useAuthStore((s) => s.status);
  const authError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loading = status === 'loading';
  const canSubmit = email.trim().length > 0 && password.length > 0;

  // En cas de succès, currentUserId change et le RootNavigator bascule vers la partie privée.
  const handleSubmit = async () => {
    await login(email, password);
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Text variant="title">Connexion</Text>

      <Input
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError();
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {/* La bascule « Afficher le mot de passe » est intégrée à l'atome Input (option password). */}
      <Input
        label="Mot de passe"
        password
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearError();
        }}
        autoCapitalize="none"
        autoCorrect={false}
      />

      {authError ? (
        <Text color="error" accessibilityRole="alert">
          {authError}
        </Text>
      ) : null}

      <Button title="Se connecter" loading={loading} disabled={!canSubmit} onPress={() => void handleSubmit()} />
      <Button title="Pas de compte ? Créer un compte" variant="ghost" onPress={onGoToRegister ?? (() => undefined)} />
    </View>
  );
}
