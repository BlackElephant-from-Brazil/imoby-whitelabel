-- supabase/seed_properties.sql
-- Imóveis de exemplo para desenvolvimento e demonstração.
-- Execute manualmente via Supabase Dashboard (SQL Editor) ou:
--   psql $DATABASE_URL -f supabase/seed_properties.sql
--
-- Usa códigos SEED-001..010 para nunca conflitar com os
-- códigos IMB-XXXX gerados automaticamente pelo trigger do painel.

-- ============================================================
-- CIDADES
-- ============================================================

INSERT INTO cities (id, name, state_code, country_code, slug, normalized)
VALUES
  ('00000001-0000-0000-0000-000000000001', 'Vinhedo',  'SP', 'BR', 'vinhedo',  'vinhedo'),
  ('00000001-0000-0000-0000-000000000002', 'Valinhos', 'SP', 'BR', 'valinhos', 'valinhos'),
  ('00000001-0000-0000-0000-000000000003', 'Campinas', 'SP', 'BR', 'campinas', 'campinas'),
  ('00000001-0000-0000-0000-000000000004', 'Louveira', 'SP', 'BR', 'louveira', 'louveira')
ON CONFLICT DO NOTHING;

-- ============================================================
-- BAIRROS
-- ============================================================

INSERT INTO neighborhoods (id, city_id, name, slug, normalized)
VALUES
  -- Vinhedo
  ('00000002-0000-0000-0000-000000000001',
    '00000001-0000-0000-0000-000000000001', 'Jardim Paulista',  'jardim-paulista',  'jardim paulista'),
  ('00000002-0000-0000-0000-000000000002',
    '00000001-0000-0000-0000-000000000001', 'Centro',           'centro',           'centro'),
  -- Valinhos
  ('00000002-0000-0000-0000-000000000003',
    '00000001-0000-0000-0000-000000000002', 'Vila Nova',        'vila-nova',        'vila nova'),
  ('00000002-0000-0000-0000-000000000004',
    '00000001-0000-0000-0000-000000000002', 'Chácara da Barra', 'chacara-da-barra', 'chacara da barra'),
  -- Campinas
  ('00000002-0000-0000-0000-000000000005',
    '00000001-0000-0000-0000-000000000003', 'Cambuí',           'cambui',           'cambui'),
  ('00000002-0000-0000-0000-000000000006',
    '00000001-0000-0000-0000-000000000003', 'Taquaral',         'taquaral',         'taquaral'),
  ('00000002-0000-0000-0000-000000000007',
    '00000001-0000-0000-0000-000000000003', 'Centro',           'centro',           'centro'),
  -- Louveira
  ('00000002-0000-0000-0000-000000000008',
    '00000001-0000-0000-0000-000000000004', 'Bairro das Flores','bairro-das-flores','bairro das flores')
ON CONFLICT DO NOTHING;

-- ============================================================
-- IMÓVEIS
-- Códigos SEED-001..010 nunca conflitam com IMB-XXXX do trigger.
-- Slugs: [typeLabel, neighborhood, city, code].map(slugify).join('-')
-- ============================================================

INSERT INTO properties (
  id, code, slug,
  title, description,
  category, type, status,
  for_rent, for_sale, rent_price, sale_price, condo_fee, iptu,
  area_total, area_useful,
  bedrooms, suites, bathrooms, parking_spaces,
  street, number, complement,
  neighborhood_id, postal_code,
  latitude, longitude, formatted_address,
  is_featured, is_main_featured, published_at
)
VALUES

-- ─── 1. Casa – Jardim Paulista / Vinhedo  (venda | destaque principal) ───────
(
  '00000003-0000-0000-0000-000000000001',
  'SEED-001',
  'casa-jardim-paulista-vinhedo-seed-001',
  'Casa em condomínio fechado com piscina e área gourmet',
  'Excelente casa em condomínio fechado no Jardim Paulista, Vinhedo. '
  '4 dormitórios, sendo 2 suítes, sala ampla com pé-direito duplo, '
  'cozinha gourmet integrada, área de lazer com piscina e churrasqueira. '
  'Condomínio com portaria 24h, academia e playground.',
  'residential', 'house', 'available',
  false, true, NULL, 850000.00, 1200.00, 380.00,
  320.00, 280.00, 4, 2, 3, 2,
  'Rua das Acácias', '120', NULL,
  '00000002-0000-0000-0000-000000000001', '13288-000',
  -23.0274, -46.9777,
  'Rua das Acácias, 120 – Jardim Paulista, Vinhedo – SP',
  true, true, now()
),

-- ─── 2. Apartamento – Cambuí / Campinas  (aluguel | destaque) ────────────────
(
  '00000003-0000-0000-0000-000000000002',
  'SEED-002',
  'apartamento-cambui-campinas-seed-002',
  'Apartamento reformado no Cambuí com vista para o Parque Taquaral',
  'Lindo apartamento reformado no coração do Cambuí, a poucos metros do '
  'Parque Taquaral. 3 dormitórios sendo 1 suíte, varanda gourmet, '
  'cozinha planejada. Prédio com elevador, portaria 24h e 2 vagas.',
  'residential', 'apartment', 'available',
  true, false, 3200.00, NULL, 900.00, 210.00,
  120.00, 105.00, 3, 1, 2, 2,
  'Rua Coronel Quirino', '847', 'Apto 82',
  '00000002-0000-0000-0000-000000000005', '13025-002',
  -22.8968, -47.0538,
  'Rua Coronel Quirino, 847, Apto 82 – Cambuí, Campinas – SP',
  true, false, now()
),

-- ─── 3. Casa – Vila Nova / Valinhos  (venda) ─────────────────────────────────
(
  '00000003-0000-0000-0000-000000000003',
  'SEED-003',
  'casa-vila-nova-valinhos-seed-003',
  'Casa térrea com jardim em bairro tranquilo de Valinhos',
  'Casa térrea bem conservada na Vila Nova, Valinhos. '
  '3 dormitórios, 1 suíte, sala de estar, copa e cozinha. '
  'Quintal amplo com jardim e área de serviço coberta. '
  'A 5 minutos do centro.',
  'residential', 'house', 'available',
  false, true, NULL, 620000.00, NULL, 290.00,
  200.00, 180.00, 3, 1, 2, 2,
  'Rua Benedito Moraes', '45', NULL,
  '00000002-0000-0000-0000-000000000003', '13278-000',
  -22.9744, -46.9959,
  'Rua Benedito Moraes, 45 – Vila Nova, Valinhos – SP',
  false, false, now()
),

-- ─── 4. Studio – Centro / Campinas  (aluguel | destaque) ─────────────────────
(
  '00000003-0000-0000-0000-000000000004',
  'SEED-004',
  'kitnet-studio-centro-campinas-seed-004',
  'Studio moderno mobiliado no centro de Campinas',
  'Studio completamente mobiliado e decorado, ideal para profissionais '
  'ou estudantes. Cozinha compacta equipada, banheiro com acabamento '
  'de alto padrão, ar-condicionado e internet inclusa no condomínio.',
  'residential', 'studio', 'available',
  true, false, 1800.00, NULL, 520.00, 85.00,
  42.00, 38.00, 1, 0, 1, 1,
  'Rua Barreto Leme', '1190', 'Apto 504',
  '00000002-0000-0000-0000-000000000007', '13010-152',
  -22.9063, -47.0618,
  'Rua Barreto Leme, 1190, Apto 504 – Centro, Campinas – SP',
  true, false, now()
),

-- ─── 5. Apartamento – Centro / Vinhedo  (venda) ──────────────────────────────
(
  '00000003-0000-0000-0000-000000000005',
  'SEED-005',
  'apartamento-centro-vinhedo-seed-005',
  'Apartamento no centro de Vinhedo próximo a todo o comércio',
  'Apartamento bem localizado no centro de Vinhedo, a passos de '
  'supermercados, farmácias e restaurantes. 2 dormitórios, sala, '
  'cozinha, 2 banheiros e vaga na garagem. Ótima oportunidade de '
  'investimento ou moradia.',
  'residential', 'apartment', 'available',
  false, true, NULL, 480000.00, 650.00, 175.00,
  85.00, 78.00, 2, 0, 2, 1,
  'Avenida Getúlio Vargas', '310', 'Apto 31',
  '00000002-0000-0000-0000-000000000002', '13280-000',
  -23.0296, -46.9750,
  'Av. Getúlio Vargas, 310, Apto 31 – Centro, Vinhedo – SP',
  false, false, now()
),

-- ─── 6. Cobertura – Taquaral / Campinas  (venda) ─────────────────────────────
(
  '00000003-0000-0000-0000-000000000006',
  'SEED-006',
  'cobertura-taquaral-campinas-seed-006',
  'Cobertura duplex com terraço privativo e vista para o Parque Taquaral',
  'Cobertura duplex de alto padrão com vista privilegiada para o '
  'Parque Taquaral. Piso inferior com sala de estar, jantar, cozinha '
  'gourmet, lavabo e 2 suítes. Piso superior com terraço de 150m², '
  'churrasqueira e piscina. 3 vagas cobertas.',
  'residential', 'penthouse', 'available',
  false, true, NULL, 1350000.00, 1800.00, 520.00,
  350.00, 310.00, 4, 3, 4, 3,
  'Rua Corcovado', '280', 'Cobertura',
  '00000002-0000-0000-0000-000000000006', '13076-040',
  -22.8885, -47.0648,
  'Rua Corcovado, 280, Cobertura – Taquaral, Campinas – SP',
  false, false, now()
),

-- ─── 7. Sobrado – Bairro das Flores / Louveira  (aluguel) ────────────────────
(
  '00000003-0000-0000-0000-000000000007',
  'SEED-007',
  'sobrado-bairro-das-flores-louveira-seed-007',
  'Sobrado amplo com varanda em condomínio fechado em Louveira',
  'Sobrado em condomínio residencial no Bairro das Flores, Louveira. '
  '3 dormitórios sendo 1 suíte master, sala integrada, cozinha americana, '
  'lavabo e área de serviço. Varanda e pequeno quintal. '
  'Condomínio com playground e salão de festas.',
  'residential', 'townhouse', 'available',
  true, false, 4500.00, NULL, 1100.00, 320.00,
  180.00, 165.00, 3, 1, 3, 2,
  'Rua Ipê Amarelo', '33', NULL,
  '00000002-0000-0000-0000-000000000008', '13290-000',
  -23.0897, -46.9484,
  'Rua Ipê Amarelo, 33 – Bairro das Flores, Louveira – SP',
  false, false, now()
),

-- ─── 8. Sala Comercial – Centro / Campinas  (aluguel) ────────────────────────
(
  '00000003-0000-0000-0000-000000000008',
  'SEED-008',
  'sala-comercial-centro-campinas-seed-008',
  'Sala comercial em edifício corporativo no centro de Campinas',
  'Sala em andar alto de edifício corporativo no centro de Campinas. '
  '65m² com planta aberta, ar-condicionado central, recepção no térreo '
  'e 2 vagas de estacionamento. Ideal para escritórios e consultórios.',
  'commercial', 'commercial_room', 'available',
  true, false, 2800.00, NULL, 1200.00, 420.00,
  65.00, 60.00, 0, 0, 1, 2,
  'Rua Campos Sales', '890', 'Sala 1205',
  '00000002-0000-0000-0000-000000000007', '13010-000',
  -22.9048, -47.0599,
  'Rua Campos Sales, 890, Sala 1205 – Centro, Campinas – SP',
  false, false, now()
),

-- ─── 9. Terreno – Jardim Paulista / Vinhedo  (venda) ─────────────────────────
(
  '00000003-0000-0000-0000-000000000009',
  'SEED-009',
  'terreno-jardim-paulista-vinhedo-seed-009',
  'Terreno plano em condomínio fechado no Jardim Paulista – Vinhedo',
  'Excelente terreno plano em condomínio fechado no Jardim Paulista, '
  'Vinhedo. 600m² com topografia regular e ótima infraestrutura '
  '(água, luz, esgoto e gás encanado). Portaria 24h e ruas pavimentadas. '
  'Ideal para construção de residência de alto padrão.',
  'mixed', 'land', 'available',
  false, true, NULL, 320000.00, 850.00, NULL,
  600.00, NULL, 0, 0, 0, 0,
  'Rua das Esmeraldas', NULL, NULL,
  '00000002-0000-0000-0000-000000000001', '13288-000',
  -23.0295, -46.9791,
  'Rua das Esmeraldas – Jardim Paulista, Vinhedo – SP',
  false, false, now()
),

-- ─── 10. Casa – Chácara da Barra / Valinhos  (venda + aluguel) ───────────────
(
  '00000003-0000-0000-0000-000000000010',
  'SEED-010',
  'casa-chacara-da-barra-valinhos-seed-010',
  'Chácara residencial com piscina e área de lazer completa em Valinhos',
  'Magnífica chácara na Chácara da Barra, Valinhos. '
  '800m² de área total com casa principal de 500m². '
  '5 dormitórios sendo 3 suítes, sala de estar, jantar e home theater. '
  'Área de lazer com piscina, churrasqueira, quadra poliesportiva e salão de festas. '
  'Aceita locação por temporada.',
  'residential', 'house', 'available',
  true, true, 8000.00, 1100000.00, NULL, 980.00,
  800.00, 500.00, 5, 3, 4, 4,
  'Estrada Municipal Ângelo Fattori', '2840', NULL,
  '00000002-0000-0000-0000-000000000004', '13278-000',
  -22.9803, -46.9861,
  'Estrada Municipal Ângelo Fattori, 2840 – Chácara da Barra, Valinhos – SP',
  false, false, now()
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- COMODIDADES
-- Inseridas apenas se a propriedade existir (ON CONFLICT DO NOTHING)
-- ============================================================

INSERT INTO property_amenities (property_id, amenity)
SELECT p.id, a.amenity
FROM (VALUES
  -- SEED-001: Casa Vinhedo
  ('00000003-0000-0000-0000-000000000001', 'pool'::amenity),
  ('00000003-0000-0000-0000-000000000001', 'barbecue'),
  ('00000003-0000-0000-0000-000000000001', 'gym'),
  ('00000003-0000-0000-0000-000000000001', 'concierge_24h'),
  ('00000003-0000-0000-0000-000000000001', 'playground'),
  ('00000003-0000-0000-0000-000000000001', 'air_conditioning'),
  -- SEED-002: Apartamento Campinas
  ('00000003-0000-0000-0000-000000000002', 'elevator'),
  ('00000003-0000-0000-0000-000000000002', 'concierge_24h'),
  ('00000003-0000-0000-0000-000000000002', 'air_conditioning'),
  -- SEED-003: Casa Valinhos
  ('00000003-0000-0000-0000-000000000003', 'barbecue'),
  ('00000003-0000-0000-0000-000000000003', 'pet_friendly'),
  -- SEED-004: Studio Campinas
  ('00000003-0000-0000-0000-000000000004', 'furnished'),
  ('00000003-0000-0000-0000-000000000004', 'air_conditioning'),
  -- SEED-005: Apartamento Vinhedo
  ('00000003-0000-0000-0000-000000000005', 'elevator'),
  ('00000003-0000-0000-0000-000000000005', 'air_conditioning'),
  -- SEED-006: Cobertura Campinas
  ('00000003-0000-0000-0000-000000000006', 'pool'),
  ('00000003-0000-0000-0000-000000000006', 'barbecue'),
  ('00000003-0000-0000-0000-000000000006', 'elevator'),
  ('00000003-0000-0000-0000-000000000006', 'concierge_24h'),
  ('00000003-0000-0000-0000-000000000006', 'party_room'),
  ('00000003-0000-0000-0000-000000000006', 'air_conditioning'),
  -- SEED-007: Sobrado Louveira
  ('00000003-0000-0000-0000-000000000007', 'barbecue'),
  ('00000003-0000-0000-0000-000000000007', 'playground'),
  ('00000003-0000-0000-0000-000000000007', 'party_room'),
  -- SEED-008: Sala Comercial Campinas
  ('00000003-0000-0000-0000-000000000008', 'concierge_24h'),
  ('00000003-0000-0000-0000-000000000008', 'air_conditioning'),
  -- SEED-009: Terreno — sem comodidades
  -- SEED-010: Chácara Valinhos
  ('00000003-0000-0000-0000-000000000010', 'pool'),
  ('00000003-0000-0000-0000-000000000010', 'barbecue'),
  ('00000003-0000-0000-0000-000000000010', 'party_room'),
  ('00000003-0000-0000-0000-000000000010', 'playground'),
  ('00000003-0000-0000-0000-000000000010', 'pet_friendly'),
  ('00000003-0000-0000-0000-000000000010', 'air_conditioning')
) AS a(property_id, amenity)
JOIN properties p ON p.id = a.property_id::uuid
ON CONFLICT DO NOTHING;
