-- RadarKM — Schema SaaS Multi-Tenant (PostgreSQL + PostGIS para Railway)
-- Suporta múltiplos motoristas, múltiplos veículos, regimes financeiros distintos
-- (alugado, próprio quitado, financiado) e malha geoespacial de microzonas.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  city_slug TEXT NOT NULL DEFAULT 'grande-florianopolis',
  plan_tier TEXT NOT NULL DEFAULT 'pilot', -- pilot | pro | fleet
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL, -- ex: "Cronos 1.3 Manual 2026"
  ownership_regime TEXT NOT NULL CHECK (ownership_regime IN ('rented', 'owned', 'financed')),
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('ethanol', 'gasoline', 'gnv', 'electric', 'hybrid')),
  consumption_km_per_unit NUMERIC(6,2) NOT NULL, -- km/L, km/m3 ou km/kWh
  fuel_price_brl NUMERIC(8,2) NOT NULL,
  -- Custos fixos (ex: aluguel semanal ou parcela mensal)
  weekly_rental_brl NUMERIC(10,2) DEFAULT 0,
  monthly_financing_brl NUMERIC(10,2) DEFAULT 0,
  monthly_fixed_overhead_brl NUMERIC(10,2) DEFAULT 0, -- seguro, IPVA, lavagem fixa
  working_days_per_week SMALLINT NOT NULL DEFAULT 7,
  -- Custos variáveis por km (0 no carro alugado quando locadora cobre manutenção)
  maintenance_per_km_brl NUMERIC(6,3) NOT NULL DEFAULT 0,
  tires_per_km_brl NUMERIC(6,3) NOT NULL DEFAULT 0,
  depreciation_per_km_brl NUMERIC(6,3) NOT NULL DEFAULT 0,
  -- Plataformas & Categorias habilitadas
  enabled_categories TEXT[] NOT NULL DEFAULT ARRAY['uber_x', 'uber_comfort', '99_pop'],
  has_large_trunk BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE driver_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  daily_km_target INTEGER NOT NULL DEFAULT 300,
  daily_net_profit_target_brl NUMERIC(10,2) NOT NULL DEFAULT 300,
  min_net_brl_per_km NUMERIC(6,2) NOT NULL DEFAULT 1.45,
  min_net_brl_per_hour NUMERIC(8,2) NOT NULL DEFAULT 42.00,
  home_zone_id TEXT NOT NULL DEFAULT 'kobrasol-campinas',
  voice_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE microzones (
  id TEXT PRIMARY KEY,
  city_slug TEXT NOT NULL DEFAULT 'grande-florianopolis',
  name TEXT NOT NULL,
  macro_region TEXT NOT NULL, -- Ilha Centro | Ilha Norte | Ilha Sul | Continente | São José | Palhoça | Biguaçu
  return_index SMALLINT NOT NULL CHECK (return_index BETWEEN 0 AND 100),
  bridge_penalty_risk SMALLINT NOT NULL DEFAULT 0, -- 0 a 100
  ideal_mode TEXT NOT NULL CHECK (ideal_mode IN ('short', 'long', 'balanced', 'avoid_peak')),
  comfort_affinity SMALLINT NOT NULL DEFAULT 50, -- 0 a 100
  boundary GEOMETRY(Polygon, 4326) NOT NULL,
  centroid GEOMETRY(Point, 4326) NOT NULL,
  notes TEXT
);

CREATE INDEX idx_microzones_boundary ON microzones USING GIST (boundary);

CREATE TABLE demand_waves (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_slug TEXT NOT NULL DEFAULT 'grande-florianopolis',
  source_type TEXT NOT NULL CHECK (source_type IN ('airport_fln', 'bus_rita_maria', 'event', 'university', 'weather')),
  title TEXT NOT NULL,
  zone_id TEXT REFERENCES microzones(id),
  starts_at TIMESTAMPTZ NOT NULL,
  peak_exit_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ NOT NULL,
  expected_crowd TEXT,
  highway_delay_minutes SMALLINT NOT NULL DEFAULT 0,
  recommended_categories TEXT[] NOT NULL DEFAULT ARRAY['uber_x', 'uber_comfort', '99_pop'],
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  weather_condition TEXT NOT NULL DEFAULT 'clear',
  odometer_start_km NUMERIC(10,1),
  odometer_end_km NUMERIC(10,1),
  total_km_driven NUMERIC(8,2) NOT NULL DEFAULT 0,
  gross_revenue_brl NUMERIC(10,2) NOT NULL DEFAULT 0,
  fixed_cost_brl NUMERIC(10,2) NOT NULL DEFAULT 0,
  variable_cost_brl NUMERIC(10,2) NOT NULL DEFAULT 0,
  net_profit_brl NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE rides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('uber_x', 'uber_comfort', 'uber_black', '99_pop', '99_plus')),
  origin_zone_id TEXT REFERENCES microzones(id),
  destination_zone_id TEXT REFERENCES microzones(id),
  fare_brl NUMERIC(10,2) NOT NULL,
  pickup_km NUMERIC(6,2) NOT NULL DEFAULT 0,
  trip_km NUMERIC(6,2) NOT NULL,
  duration_minutes SMALLINT NOT NULL,
  variable_cost_brl NUMERIC(10,2) NOT NULL,
  net_margin_brl NUMERIC(10,2) NOT NULL,
  scorer_verdict TEXT CHECK (scorer_verdict IN ('green', 'yellow', 'red')),
  scorer_score SMALLINT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
