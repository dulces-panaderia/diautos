import type { ExplanationContext } from '../../domain/explanation';
import type { ExplainerPort } from '../../application/ports';
import { getConfig } from '../config';

/** Pide a un LLM (Anthropic) que explique el ranking en lenguaje simple. Devuelve null si falla o no hay clave. */
export class AnthropicExplainer implements ExplainerPort {
  async explain(ctx: ExplanationContext): Promise<string | null> {
    const { anthropicApiKey: key, llmModel } = getConfig();
    if (!key || ctx.ranking.length === 0) return null;

    const system =
      'Sos un asistente para mecánicos de taller en Argentina. Te paso el resultado de un motor de reglas con un ranking de fallas probables. ' +
      'Explicalo en español rioplatense, simple y directo, en 120 palabras como máximo. ' +
      'Reglas: usá SOLO las fallas del ranking, no inventes otras ni cambies sus porcentajes; ' +
      'mencioná la más probable y por qué (según los códigos y síntomas); indicá las primeras pruebas para confirmar; ' +
      'cerrá aclarando que es una sugerencia a confirmar. Sin títulos ni listas largas.';

    const payload = {
      vehiculo: ctx.vehicle,
      codigos: ctx.dtcs,
      sintomas: ctx.symptoms,
      ranking: ctx.ranking.map((r) => ({
        falla: r.name,
        probabilidad_pct: r.probability,
        evidencia: r.evidence,
        pruebas: r.tests.map((t) => t.description),
      })),
    };

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({
          model: llmModel,
          max_tokens: 500,
          system,
          messages: [{ role: 'user', content: JSON.stringify(payload) }],
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) {
        console.error('LLM error', res.status, await res.text());
        return null;
      }
      const data: any = await res.json();
      const text = (data.content ?? []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n').trim();
      return text || null;
    } catch (e) {
      console.error('LLM fallo', e);
      return null;
    }
  }
}
