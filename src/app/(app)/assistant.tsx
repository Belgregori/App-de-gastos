import { useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { askAssistant } from '@/services/ai';
import { isAiConfigured } from '@/services/env';
import { useLedgerStore } from '@/store/ledgerStore';
import { answerLedgerQuestion } from '@/utils/assistant';
import { maskSensitiveText } from '@/utils/privacy';

const PROMPTS = [
  '¿En qué se fue más plata?',
  'Compará este mes con el anterior',
  '¿Cuánto me queda libre según mis gastos fijos?',
];

export default function AssistantScreen() {
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const categories = useLedgerStore((state) => state.categories);
  const [question, setQuestion] = useState(PROMPTS[0] ?? '');
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = async (text: string) => {
    const local = answerLedgerQuestion(text, movements, categories, period);
    setAnswer(local);
    setError(null);
    if (!isAiConfigured()) {
      return;
    }
    try {
      const remote = await askAssistant({
        prompt: maskSensitiveText(`${text}\n${local}`),
      });
      setAnswer(maskSensitiveText(remote.message));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'El asistente remoto no respondió. Quedó la lectura local.');
    }
  };

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Asistente
      </AppText>
      <AppText variant="title">Sobre tus datos</AppText>
      <AppText tone="muted">Responde con el historial local. Antes de enviar nada, se enmascaran datos sensibles.</AppText>
      {PROMPTS.map((prompt) => (
        <Button key={prompt} label={prompt} variant="ghost" onPress={() => void ask(prompt)} />
      ))}
      <TextField label="Pregunta" value={question} onChangeText={setQuestion} />
      <Button label="Preguntar" onPress={() => void ask(question)} />
      {answer ? <AppText>{answer}</AppText> : null}
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </Screen>
  );
}
