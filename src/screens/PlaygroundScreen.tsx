// ÉCRAN TEMPORAIRE : sert à voir les atomes en clair et en sombre. À supprimer quand les vrais écrans existent.
import { useState } from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Input, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

export default function PlaygroundScreen() {
  const { theme, mode, toggleMode } = useTheme();
  const { colors, spacing } = theme;
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }} keyboardShouldPersistTaps="handled">
        <Text variant="title">Playground</Text>
        <Text variant="caption" color="textMuted">
          Thème actuel : {mode}
        </Text>
        <Button title={mode === 'dark' ? 'Passer en clair' : 'Passer en sombre'} onPress={toggleMode} />

        <Text variant="subtitle">Texte</Text>
        <Text variant="title">Titre</Text>
        <Text variant="subtitle">Sous-titre</Text>
        <Text>Corps de texte (body)</Text>
        <Text variant="label">Libellé (label)</Text>
        <Text variant="caption" color="textMuted">
          Légende (caption, atténuée)
        </Text>
        <Text color="primary">Texte couleur primaire</Text>
        <Text color="error">Texte d’erreur</Text>
        <Text color="success">Texte de succès</Text>

        <Text variant="subtitle">Boutons</Text>
        <Button title="Primaire" onPress={() => undefined} />
        <Button title="Secondaire" variant="secondary" onPress={() => undefined} />
        <Button title="Ghost" variant="ghost" onPress={() => undefined} />
        <Button title="Désactivé" disabled onPress={() => undefined} />
        <Button
          title="Chargement…"
          loading={loading}
          onPress={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1500);
          }}
        />

        <Text variant="subtitle">Champs</Text>
        <Input label="Nom" placeholder="Votre nom" value={name} onChangeText={setName} />
        <Input label="Mot de passe" placeholder="8 caractères minimum" password value={password} onChangeText={setPassword} />
        <Input label="Email" placeholder="vous@exemple.com" error="Le format de l'email est invalide." />

        <Text variant="subtitle">Badges</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Badge label="Neutre" />
          <Badge label="Facile" tone="success" />
          <Badge label="Moyen" tone="warning" />
          <Badge label="Difficile" tone="danger" />
          <Badge label="30 min" tone="primary" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
