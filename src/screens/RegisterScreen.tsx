import { useState } from 'react';
import { View } from 'react-native';
import { Button, Input, Text } from '@/components/atoms';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import { validateConfirm, validateEmail, validateName, validatePassword } from '@/utils/validators';

type Props = {
  /** Appelé quand on touche « Se connecter » (branché par la navigation). */
  onGoToLogin?: () => void;
};

type FieldName = 'name' | 'email' | 'password' | 'confirm';
type Errors = Record<FieldName, string | null>;

const NO_ERRORS: Errors = { name: null, email: null, password: null, confirm: null };

export default function RegisterScreen({ onGoToLogin }: Props) {
  const { theme } = useTheme();
  const register = useAuthStore((s) => s.register);
  const status = useAuthStore((s) => s.status);
  const authError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>(NO_ERRORS);

  const validators: Record<FieldName, () => string | null> = {
    name: () => validateName(name),
    email: () => validateEmail(email),
    password: () => validatePassword(password),
    confirm: () => validateConfirm(password, confirm),
  };

  // Validation champ par champ à la sortie du champ (onBlur), puis pour tous les champs à l'envoi.
  const validateField = (field: FieldName) => setErrors((previous) => ({ ...previous, [field]: validators[field]() }));

  const handleSubmit = async () => {
    const next: Errors = {
      name: validators.name(),
      email: validators.email(),
      password: validators.password(),
      confirm: validators.confirm(),
    };
    setErrors(next);
    if (Object.values(next).some((error) => error !== null)) return;
    // En cas de succès, currentUserId change et le RootNavigator bascule vers la partie privée.
    await register(name, email, password);
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Text variant="title">Créer un compte</Text>

      <Input
        label="Nom"
        value={name}
        onChangeText={(text) => {
          setName(text);
          clearError();
        }}
        onBlur={() => validateField('name')}
        error={errors.name}
        autoCapitalize="words"
      />
      <Input
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError();
        }}
        onBlur={() => validateField('email')}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Input
        label="Mot de passe"
        password
        value={password}
        onChangeText={setPassword}
        onBlur={() => validateField('password')}
        error={errors.password}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Input
        label="Confirmation du mot de passe"
        password
        value={confirm}
        onChangeText={setConfirm}
        onBlur={() => validateField('confirm')}
        error={errors.confirm}
        autoCapitalize="none"
        autoCorrect={false}
      />

      {authError ? (
        <Text color="error" accessibilityRole="alert">
          {authError}
        </Text>
      ) : null}

      <Button title="S'inscrire" loading={status === 'loading'} onPress={() => void handleSubmit()} />
      <Button title="Déjà un compte ? Se connecter" variant="ghost" onPress={onGoToLogin ?? (() => undefined)} />
    </View>
  );
}
