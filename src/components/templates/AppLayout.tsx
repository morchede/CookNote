import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Header from '@/components/organisms/Header';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  children: ReactNode;
  /** Présent : affiche le Header avec ce titre. */
  title?: string;
  onBack?: () => void;
  onProfilePress?: () => void;
  /** true : le contenu défile (ScrollView). false : le contenu gère son propre défilement (FlatList…). */
  scroll?: boolean;
  /** Remonte le contenu quand le clavier s'ouvre. */
  keyboardAvoiding?: boolean;
  /** Bords protégés par la zone sûre. Dans un onglet, le bas est déjà géré par la barre d'onglets. */
  edges?: readonly Edge[];
  contentStyle?: StyleProp<ViewStyle>;
};

const DEFAULT_EDGES: readonly Edge[] = ['top', 'left', 'right'];

/** Gabarit commun des écrans : zone sûre, barre d'état adaptée au thème, header, clavier, défilement. */
export default function AppLayout({
  children,
  title,
  onBack,
  onProfilePress,
  scroll = false,
  keyboardAvoiding = true,
  edges = DEFAULT_EDGES,
  contentStyle,
}: Props) {
  const { theme, mode } = useTheme();

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[{ padding: theme.spacing.md, gap: theme.spacing.md }, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      {title !== undefined ? <Header title={title} onBack={onBack} onProfilePress={onProfilePress} /> : null}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}
