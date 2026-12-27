import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

/** Navigation vers la racine (Scan, Profil) depuis n'importe quel écran imbriqué. */
export function useRootNavigation(): NativeStackNavigationProp<RootStackParamList> {
  return useNavigation<NativeStackNavigationProp<RootStackParamList>>();
}
