import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { confirmDiagnosis, getDiagnosis, listFaults } from '../../application/services/diagnosisService';
import type { DiagnosisDetail, FaultOption } from '../../domain/entities';
import { difficultyDots, difficultyLabel } from '../../domain/rules';
import { Badge, Body, Button, Card, Chip, ErrorText, Field, Gauge, H1, H2, Loading, Row, Screen } from '../components/ui';
import { colors } from '../theme';

export default function DiagnoseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [d, setD] = useState<DiagnosisDetail | null>(null);
  const [confirmedName, setConfirmedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [allFaults, setAllFaults] = useState<FaultOption[] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await getDiagnosis(id);
      setD(r.diagnosis);
      setConfirmedName(r.confirmedFaultName);
    } catch (e: any) {
      setError(e.message);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function openAll() {
    setShowAll(true);
    if (!allFaults) setAllFaults(await listFaults().catch(() => []));
  }

  async function confirm() {
    if (!choice) return;
    setBusy(true);
    setError(null);
    try {
      await confirmDiagnosis(id, choice, notes);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !d) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  if (!d) return <Loading />;

  return (
    <Screen>
      <H1>{d.vehicles?.plate}</H1>
      <Body muted>
        {d.vehicles?.make} {d.vehicles?.model} {d.vehicles?.year ?? ''} · {new Date(d.created_at).toLocaleString('es-AR')}
      </Body>
      {d.dtc_codes.length > 0 && <Body>Códigos: {d.dtc_codes.join(', ')}</Body>}

      {d.explanation && (
        <Card style={{ backgroundColor: colors.amberSoft, borderColor: colors.amber }}>
          <H2>En criollo</H2>
          <Body>{d.explanation}</Body>
        </Card>
      )}

      <H2>Fallas más probables</H2>
      {d.ranking.length === 0 && <Body muted>No hay fallas para estos datos en la base de conocimiento.</Body>}
      {d.ranking.map((r, i) => (
        <Card key={r.fault_id}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Text style={{ flex: 1, fontSize: 17, fontWeight: '800', color: colors.ink }}>{r.name}</Text>
            <Text style={{ fontSize: 20, fontWeight: '800', color: i === 0 ? colors.ink : colors.steel }}>{r.probability}%</Text>
          </Row>
          <Gauge value={r.probability} strong={i === 0} />
          {r.system ? <Body muted>{r.system}</Body> : null}
          {r.evidence.length > 0 && <Body muted>Por: {r.evidence.join(' · ')}</Body>}
          {r.tests.length > 0 && (
            <View style={{ gap: 6, marginTop: 4 }}>
              <Text style={{ fontWeight: '700', color: colors.ink }}>Para confirmar</Text>
              {r.tests.map((t) => (
                <Body key={t.description}>
                  <Text style={{ color: colors.amber }}>{difficultyDots(t.difficulty)}</Text> {t.description} <Text style={{ color: colors.steel }}>({difficultyLabel[t.difficulty]})</Text>
                </Body>
              ))}
            </View>
          )}
        </Card>
      ))}

      <H2>Falla real</H2>
      {d.confirmed_fault_id ? (
        <Card style={{ borderColor: colors.ok }}>
          <Badge tone="ok" label="Confirmada" />
          <Text style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>{confirmedName ?? `Falla #${d.confirmed_fault_id}`}</Text>
          {d.notes ? <Body muted>{d.notes}</Body> : null}
        </Card>
      ) : (
        <Card>
          <Body>Cuando termines la reparación, marcá cuál era la falla. Eso mejora las sugerencias para todos (sin compartir datos de tu taller ni de tu cliente).</Body>
          <Row style={{ flexWrap: 'wrap' }}>
            {d.ranking.map((r) => (
              <Chip key={r.fault_id} label={r.name} selected={choice === r.fault_id} onPress={() => setChoice(r.fault_id)} />
            ))}
          </Row>
          {!showAll ? (
            <Button small variant="secondary" title="Era otra falla" onPress={openAll} />
          ) : (
            <Row style={{ flexWrap: 'wrap' }}>
              {(allFaults ?? []).map((f) => (
                <Chip key={f.id} label={f.name} selected={choice === f.id} onPress={() => setChoice(f.id)} />
              ))}
            </Row>
          )}
          <Field label="Notas (opcional)" value={notes} onChangeText={setNotes} multiline />
          <ErrorText>{error}</ErrorText>
          <Button title="Confirmar falla real" onPress={confirm} disabled={!choice} loading={busy} />
        </Card>
      )}
    </Screen>
  );
}
