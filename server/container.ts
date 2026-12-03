/**
 * Raíz de composición: único lugar que conoce las implementaciones concretas
 * y las conecta con el caso de uso.
 */
import { DiagnoseUseCase } from './application/diagnoseUseCase';
import { getConfig } from './infrastructure/config';
import { AnthropicExplainer } from './infrastructure/llm/anthropicExplainer';
import { SupabaseDiagnosisRepository } from './infrastructure/supabase/supabaseDiagnosisRepository';
import { SupabaseIdentity } from './infrastructure/supabase/supabaseIdentity';
import { SupabaseKnowledgeRepository } from './infrastructure/supabase/supabaseKnowledgeRepository';
import { SupabaseVehicleRepository } from './infrastructure/supabase/supabaseVehicleRepository';
import { createUserClient } from './infrastructure/supabase/userClient';

/** Arma el caso de uso con un cliente de Supabase que actúa con el token del usuario. */
export function createDiagnoseUseCase(token: string): DiagnoseUseCase {
  const sb = createUserClient(token);
  return new DiagnoseUseCase({
    identity: new SupabaseIdentity(sb, token),
    vehicles: new SupabaseVehicleRepository(sb),
    knowledge: new SupabaseKnowledgeRepository(sb),
    history: new SupabaseDiagnosisRepository(sb),
    explainer: new AnthropicExplainer(),
    dailyLlmLimit: getConfig().dailyLlmLimit,
  });
}
