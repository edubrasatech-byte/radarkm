# RadarKM — Copiloto Tático com IA para Motoristas de App

**RadarKM** é um SaaS copiloto em tempo real focado inicialmente na **Grande Florianópolis**, projetado para maximizar o lucro líquido por hora e por quilômetro de motoristas **Uber (X, Comfort, Black)** e **99**.

O sistema se adapta dinamicamente ao perfil econômico de cada motorista e veículo (alugado, próprio quitado ou financiado; etanol, gasolina, GNV, híbrido ou elétrico).

---

## Perfil Piloto Configurado (Editável no App)
- **Veículo:** Fiat Cronos 1.3 Manual (2026) — UberX, Comfort e 99
- **Regime:** Alugado (`R$ 790/semana`, manutenção/depreciação `R$ 0,00/km`)
- **Consumo Real:** `10,5 km/L` no Etanol
- **Meta de Teste:** `300 km/dia`

---

## Arquitetura do Projeto

```text
radarkm/
├── db/
│   └── schema.sql            # Schema SaaS multi-tenant PostgreSQL + PostGIS (Railway)
├── src/
│   ├── app/                  # Next.js App Router (PWA Cockpit + Briefing + API Routes)
│   ├── components/           # UX/UI Dark OLED Cockpit, Mapa MapLibre, Semáforo, Onboarding
│   └── lib/
│       ├── economics.ts      # Motor financeiro adaptativo (alugado/próprio/financiado + CPK)
│       ├── floripa-zones.ts  # 26 microzonas GeoJSON da Grande Florianópolis + fator ponte/rodovia
│       ├── waves-radar.ts    # Ondas da Rodoviária Rita Maria, Aeroporto FLN, Eventos e Clima
│       ├── strategy.ts       # Estrategista IA (Tiro Curto vs. Tiro Longo + timeline hora a hora)
│       ├── ride-scorer.ts    # Motor de decisão <50ms (Verde / Amarelo / Vermelho)
│       └── store.ts          # Persistência local JSON para testes imediatos + contrato API
└── tests/                    # Testes automatizados nativos (node --test)
```

---

## Rodando Localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` (e teste no celular pela mesma rede Wi-Fi ou instalando como PWA).

### Rodando os testes unitários
```bash
npm test
```

---

## Etapas do Produto
1. **Etapa 1 (Concluída neste repositório):** Motor financeiro adaptativo multi-veículo, malha de microzonas da Grande Florianópolis, ondas FLN/Rita Maria/Eventos, motor de pontuação de corridas e PWA Cockpit + Sala de Guerra com Mapa Interativo.
2. **Etapa 2 (Em evolução):** Importador de print/resumo Uber & 99 via OCR + histórico persistente em PostgreSQL no Railway.
3. **Etapa 3:** Workers agendados na VPS para coleta automática de clima, voos FLN, grade Rita Maria e agenda de eventos/festas.
4. **Etapa 4:** App Android nativo (Kotlin) com `AccessibilityService` + Overlay flutuante sobre Uber e 99.
5. **Etapa 5:** Onboarding público SaaS, cobrança recorrente e inteligência coletiva de demanda.
