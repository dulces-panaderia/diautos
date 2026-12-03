import { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { describeCodes, listSymptoms, runDiagnosis } from '../../application/services/diagnosisService';
import { listVehicles } from '../../application/services/vehicleService';
import type { Symptom, Vehicle } from '../../domain/entities';
import { filterVehicles, parseDtcInput } from '../../domain/rules';
import { Body, Button, Card, Chip, Empty, ErrorText, Field, H1, Loading, Row, Screen } from '../components/ui';
import { colors } from '../theme';

export default function DiagnoseNewScreen() {
  const router = useRouter();
  const { vehicle: vehicleParam } = useLocalSearchParams<{ vehicle?: string }>();
  const [step, setStep] = useState(vehicleParam ? 2 : 1);
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [q, setQ] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [descs, setDescs] = useState<Record<string, string>>({});
  const [odometer, setOdometer] = useState('');
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listVehicles()
      .catch(() => [] as Vehicle[])
      .then((list) => {
        setVehicles(list);
        if (vehicleParam) setVehicle(list.find((v) => v.id === vehicleParam) ?? null);
      });
    listSymptoms().then(setSymptoms).catch(() => setSymptoms([]));
  }, [vehicleParam]);

  useEffect(() => {
    if (!codes.length) return;
    describeCodes(codes).then(setDescs).catch(() => {});
  }, [codes]);

  const filtered = useMemo(() => filterVehicles(vehicles ?? [], q), [vehicles, q]);

  function addCodes() {
    setError(null);
    const { valid, invalid } = parseDtcInput(codeInput);
    if (invalid.length) return setError(`Código no válido: ${invalid.join(', ')}. Formato esperado: P0300 (una letra P, C, B o U y 4 dígitos).`);
    setCodes((prev) => [...new Set([...prev, ...valid])]);
    setCodeInput('');
  }

  async function run() {
    if (!vehicle) return;
    setError(null);
    setBusy(true);
    try {
      const r = await runDiagnosis({ vehicleId: vehicle.id, codes, symptomIds: picked, odometerText: odometer });
      router.replace(`/diagnose/${r.id}`);
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  }

  const stepLabel = ['Vehículo', 'Códigos', 'Síntomas'];

  return (
    <Screen>
      <Row>
        {stepLabel.map((l, i) => (
          <View key={l} style={{ flex: 1, gap: 4 }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: step >= i + 1 ? colors.amber : colors.line }} />
            <Text style={{ fontSize: 12, fontWeight: step === i + 1 ? '800' : '500', color: colors.ink }}>{l}</Text>
          </View>
        ))}
      </Row>

      {step === 1 && (
        <>
          <H1>¿Qué vehículo es?</H1>
          <Field label="Buscar por patente, marca o modelo" value={q} onChangeText={setQ} autoCapitalize="characters" />
          {!vehicles && <Loading />}
          {vehicles && filtered.length === 0 && <Empty>No hay vehículos. Agregá el primero.</Empty>}
          {filtered.slice(0, 30).map((v) => (
            <Card key={v.id} onPress={() => { setVehicle(v); setStep(2); }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: colors.ink }}>{v.plate}</Text>
              <Body>{v.make} {v.model} {v.year ?? ''}</Body>
            </Card>
          ))}
          <Button variant="secondary" title="Agregar un vehículo nuevo" onPress={() => router.push('/vehicle/new')} />
        </>
      )}

      {step === 2 && (
        <>
          <H1>Códigos de falla</H1>
          {vehicle && <Body muted>{vehicle.plate} · {vehicle.make} {vehicle.model}</Body>}
          <Field label="Código OBD-II (podés cargar varios)" value={codeInput} onChangeText={setCodeInput} autoCapitalize="characters" autoCorrect={false} placeholder="Ej: P0300" onSubmitEditing={addCodes} />
          <Button variant="secondary" title="Agregar código" onPress={addCodes} />
          {codes.map((c) => (
            <Card key={c}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.ink }}>{c}</Text>
                <Button small variant="secondary" title="Quitar" onPress={() => setCodes(codes.filter((x) => x !== c))} />
              </Row>
              <Body muted>{descs[c] ?? 'Código fuera de la base: el sistema igual lo guarda, pero no puede rankear con él.'}</Body>
            </Card>
          ))}
          <Field label="Kilometraje (opcional)" value={odometer} onChangeText={setOdometer} keyboardType="number-pad" />
          <ErrorText>{error}</ErrorText>
          <Button title="Siguiente: síntomas" onPress={() => { setError(null); if (!vehicle) { setStep(1); return; } setStep(3); }} />
          <Button variant="secondary" title="Cambiar vehículo" onPress={() => setStep(1)} />
        </>
      )}

      {step === 3 && (
        <>
          <H1>¿Qué síntomas tiene?</H1>
          <Body muted>Marcá todos los que apliquen. Si no hay ninguno, podés diagnosticar solo con el código.</Body>
          <Row style={{ flexWrap: 'wrap' }}>
            {symptoms.map((s) => (
              <Chip key={s.id} label={s.name} selected={picked.includes(s.id)} onPress={() => setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id]))} />
            ))}
          </Row>
          <ErrorText>{error}</ErrorText>
          <Button title="Diagnosticar" onPress={run} loading={busy} />
          <Button variant="secondary" title="Volver" onPress={() => setStep(2)} disabled={busy} />
        </>
      )}
    </Screen>
  );
}
