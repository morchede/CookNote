import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { validateConfirm, validateEmail, validateName, validatePassword } from '@/utils/validators';

type Props = {
  /** Appelé quand on touche « Se connecter » (branché par la navigation). */
  onGoToLogin?: () => void;
};

type FieldName = 'name' | 'email' | 'password' | 'confirm';
type Errors = Record<FieldName, string | null>;

const NO_ERRORS: Errors = { name: null, email: null, password: null, confirm: null };

export default function RegisterScreen({ onGoToLogin }: Props) {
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

  const validateField = (field: FieldName) =>
    setErrors((prev) => ({ ...prev, [field]: validators[field]() }));

  const handleSubmit = async () => {
    const next: Errors = {
      name: validators.name(),
      email: validators.email(),
      password: validators.password(),
      confirm: validators.confirm(),
    };
    setErrors(next);
    if (Object.values(next).some((e) => e !== null)) return;
    // En cas de succès, currentUserId change et le RootNavigator bascule vers la partie privée.
    await register(name, email, password);
  };

  const loading = status === 'loading';

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Créer un compte</Text>

      <Field
        label="Nom"
        value={name}
        onChangeText={(t) => { setName(t); clearError(); }}
        onBlur={() => validateField('name')}
        error={errors.name}
        autoCapitalize="words"
      />
      <Field
        label="Email"
        value={email}
        onChangeText={(t) => { setEmail(t); clearError(); }}
        onBlur={() => validateField('email')}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Field
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        onBlur={() => validateField('password')}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
      />
      <Field
        label="Confirmation"
        value={confirm}
        onChangeText={setConfirm}
        onBlur={() => validateField('confirm')}
        error={errors.confirm}
        secureTextEntry
        autoCapitalize="none"
      />

      {authError ? <Text style={styles.error}>{authError}</Text> : null}

      <Pressable style={[styles.button, loading && styles.disabled]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>S'inscrire</Text>}
      </Pressable>

      <Pressable onPress={onGoToLogin}>
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
      </Pressable>
    </ScrollView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  error: string | null;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'words';
  keyboardType?: 'default' | 'email-address';
};

/** TODO : remplacer par l'atome Input d'Emna dès qu'il est fusionné dans main. */
function Field({ label, error, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, error ? styles.inputError : null]} {...inputProps} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 12 },
  field: { gap: 4 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 12, fontSize: 16 },
  inputError: { borderColor: '#c62828' },
  error: { color: '#c62828', fontSize: 13 },
  button: { backgroundColor: '#e65100', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { textAlign: 'center', marginTop: 12, color: '#e65100' },
});
