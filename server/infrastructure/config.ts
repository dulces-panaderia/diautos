/** Lee la configuración desde variables de entorno (en Vercel: Settings > Environment Variables). */
export function getConfig() {
  return {
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    llmModel: process.env.LLM_MODEL || 'claude-haiku-5-5',
    dailyLlmLimit: Number(process.env.DAILY_LLM_LIMIT || 100),
    allowedOrigin: process.env.ALLOWED_ORIGIN || '*',
  };
}
