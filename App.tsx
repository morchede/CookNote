import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, Switch, Text, View } from 'react-native';
import { RecipeNotFoundError } from '@/repositories/errors';
import { recipeRepository, setSimulateErrors } from '@/repositories/recipeRepository';
import { useRecipesStore } from '@/store/useRecipesStore';
import { withRetry } from '@/utils/withRetry';

export default function App() {
  const [log, setLog] = useState<string[]>([]);
  const [simulate, setSimulate] = useState(false);
  const status = useRecipesStore((s) => s.status);
  const error = useRecipesStore((s) => s.error);
  const catalogSize = useRecipesStore((s) => s.catalog.length);
  const daily = useRecipesStore((s) => s.dailyRecipe?.title ?? '—');
  const loadCatalog = useRecipesStore((s) => s.loadCatalog);
  const loadDaily = useRecipesStore((s) => s.loadDaily);
  const retry = useRecipesStore((s) => s.retry);

  const run = async (label: string, fn: () => Promise<string>) => {
    const start = Date.now();
    let line: string;
    try {
      line = `OK  ${label} : ${await fn()} (${Date.now() - start} ms)`;
    } catch (e) {
      line = `ERR ${label} : ${e instanceof Error ? `${e.name} - ${e.message}` : String(e)}`;
    }
    setLog((prev) => [line, ...prev]);
  };

  const toggleSimulate = (value: boolean) => {
    setSimulate(value);
    setSimulateErrors(value);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontWeight: '700' }}>Simuler des erreurs (1 requête sur 3)</Text>
          <Switch value={simulate} onValueChange={toggleSimulate} />
        </View>

        <Text>Store : status = {status} | catalogue = {catalogSize} | du jour = {daily}</Text>
        {error ? <Text style={{ color: '#c62828' }}>Erreur store : {error}</Text> : null}

        <Btn title="getAll()" onPress={() => run('getAll', async () => `${(await recipeRepository.getAll()).length} recettes`)} />
        <Btn
          title="getById('r-001')"
          onPress={() => run('getById r-001', async () => (await recipeRepository.getById('r-001')).title)}
        />
        <Btn
          title="getById('inconnu') → RecipeNotFoundError"
          onPress={() =>
            run('getById inconnu', async () => {
              try {
                await recipeRepository.getById('inconnu');
                return 'aucune erreur (anormal)';
              } catch (e) {
                if (e instanceof RecipeNotFoundError) return `instanceof OK, recipeId = ${e.recipeId}`;
                throw e;
              }
            })
          }
        />
        <Btn
          title="getByCategory('dessert')"
          onPress={() => run('dessert', async () => `${(await recipeRepository.getByCategory('dessert')).length} recettes`)}
        />
        <Btn
          title="search('THON') et search('creme')"
          onPress={() =>
            run('search', async () => {
              const a = await recipeRepository.search('THON');
              const b = await recipeRepository.search('creme');
              return `thon: ${a.map((r) => r.id).join(',')} | creme: ${b.map((r) => r.id).join(',')}`;
            })
          }
        />
        <Btn title="getRandom()" onPress={() => run('random', async () => (await recipeRepository.getRandom()).title)} />
        <Btn
          title="getAll() avec withRetry(3)"
          onPress={() => run('withRetry', async () => `${(await withRetry(() => recipeRepository.getAll(), 3)).length} recettes`)}
        />
        <Btn title="Store : loadCatalog()" onPress={() => void loadCatalog()} />
        <Btn title="Store : loadDaily()" onPress={() => void loadDaily()} />
        <Btn title="Store : retry()" onPress={() => void retry()} />
        <Btn title="Vider le journal" onPress={() => setLog([])} />

        {log.map((l, i) => (
          <Text key={`${i}-${l}`} style={{ fontFamily: 'monospace', fontSize: 11 }}>
            {l}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Btn({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: '#e65100', padding: 12, borderRadius: 8 }}>
      <Text style={{ color: '#fff', fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}