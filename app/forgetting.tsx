import { Stack } from 'expo-router';
import { defaultAiClient, type Suggestion } from '../src/ai/client';
import { buildSnapshot } from '../src/ai/snapshot';
import { ForgettingView } from '../src/components/Forgetting';
import { getDatabase } from '../src/db/client';
import { createProfileRepository, createTaskRepository } from '../src/db/repos';
import { tasks } from '../src/db/schema';

const client = defaultAiClient();

async function loadSnapshot() {
  const db = await getDatabase();
  return buildSnapshot(createProfileRepository(db).list()[0] ?? null, createTaskRepository(db).list());
}

// One multi-row insert: all accepted tasks are saved, or none are.
async function saveTasks(accepted: Suggestion[]) {
  if (accepted.length === 0) return;
  const db = await getDatabase();
  db.insert(tasks)
    .values(accepted.map((s) => ({ title: s.title, category: s.category, deadline: s.deadline, notes: s.notes })))
    .run();
}

export default function Forgetting() {
  return (
    <>
      <Stack.Screen options={{ title: 'What am I forgetting?' }} />
      <ForgettingView client={client} loadSnapshot={loadSnapshot} onSave={saveTasks} />
    </>
  );
}
