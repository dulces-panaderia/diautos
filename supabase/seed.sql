-- =====================================================================
-- DIAUTOS · Base de conocimiento inicial (arranque en frío)
-- Ejecutar DESPUES de schema.sql. Se puede volver a correr sin duplicar.
-- Los "weight" son pseudo-conteos: mientras mas alto, mas probable es la falla.
-- Es una base chica para validar el MVP: revisala y ampliala con tu criterio.
-- =====================================================================

-- ---------- Fallas ----------
insert into public.kb_faults (id, name, system, description) values
 (1,  'Bujías desgastadas', 'Encendido', 'Electrodos gastados o con depósitos: chispa débil y fallos de combustión.'),
 (2,  'Bobina de encendido defectuosa', 'Encendido', 'La bobina no entrega chispa suficiente en uno o más cilindros.'),
 (3,  'Inyector obstruido o defectuoso', 'Combustible', 'Pulverización o caudal incorrecto en uno o más cilindros.'),
 (4,  'Fuga de vacío en admisión', 'Admisión', 'Entra aire no medido por mangueras, juntas o múltiple, empobreciendo la mezcla.'),
 (5,  'Sensor MAF sucio o defectuoso', 'Admisión', 'Mide mal el caudal de aire y la ECU calcula mal la mezcla.'),
 (6,  'Bomba de combustible débil', 'Combustible', 'No sostiene presión o caudal bajo carga.'),
 (7,  'Filtro de combustible tapado', 'Combustible', 'Restringe el paso de combustible y baja la presión.'),
 (8,  'Catalizador degradado', 'Escape', 'El catalizador perdió eficiencia de conversión.'),
 (9,  'Sonda lambda (O2) defectuosa', 'Escape', 'Señal lenta, fija o fuera de rango; la ECU no corrige bien la mezcla.'),
 (10, 'Válvula EGR trabada o tapada', 'Emisiones', 'Carbonilla que impide el flujo o el cierre correcto de la válvula.'),
 (11, 'Sensor de temperatura del refrigerante (ECT) defectuoso', 'Refrigeración', 'Informa una temperatura incorrecta a la ECU.'),
 (12, 'Termostato defectuoso', 'Refrigeración', 'Abierto o trabado: el motor tarda en calentar o se sobrecalienta.'),
 (13, 'Sensor de posición del cigüeñal (CKP) defectuoso', 'Encendido', 'Señal de giro ausente o intermitente: tirones, apagones o no arranca.'),
 (14, 'Sensor de posición del árbol de levas (CMP) defectuoso', 'Encendido', 'Sincronismo erróneo de inyección y encendido.'),
 (15, 'Cuerpo de mariposa sucio o sensor TPS defectuoso', 'Admisión', 'Carbonilla o señal errática de posición de mariposa.'),
 (16, 'Válvula de ralentí (IAC) sucia o defectuosa', 'Admisión', 'No regula bien el aire en ralentí.'),
 (17, 'Tapa de combustible floja o en mal estado', 'Emisiones', 'El tanque no sella y el sistema EVAP detecta fuga.'),
 (18, 'Válvula de purga EVAP defectuosa', 'Emisiones', 'Queda abierta o cerrada y rompe el sellado del sistema EVAP.'),
 (19, 'Batería o alternador con baja carga', 'Eléctrico', 'Tensión insuficiente para el sistema eléctrico.'),
 (20, 'Sensor de detonación (KS) defectuoso', 'Motor', 'No detecta el cascabeleo o genera señal errónea.'),
 (21, 'Compresión baja o desgaste interno', 'Motor', 'Aros, válvulas o junta de culata con pérdida de compresión.'),
 (22, 'Cableado o masa defectuosa del sensor', 'Eléctrico', 'Conectores sulfatados, cables cortados o masa floja.'),
 (23, 'Sensor MAP defectuoso', 'Admisión', 'Lectura de presión del múltiple incorrecta.'),
 (24, 'Fuga en el escape', 'Escape', 'Entra aire falso antes de la sonda y altera sus lecturas.'),
 (25, 'Filtro de aire tapado', 'Admisión', 'Restringe el flujo de aire y enriquece la mezcla.')
on conflict (id) do nothing;

-- ---------- Sintomas ----------
insert into public.kb_symptoms (id, name) values
 (1,  'Ralentí inestable'),
 (2,  'Tirones al acelerar'),
 (3,  'Pérdida de potencia'),
 (4,  'Consumo excesivo de combustible'),
 (5,  'Dificultad para arrancar en frío'),
 (6,  'Se apaga al detenerse'),
 (7,  'Humo negro por el escape'),
 (8,  'Olor a combustible'),
 (9,  'Sobrecalentamiento'),
 (10, 'Tarda mucho en calentar'),
 (11, 'Silbido en la admisión'),
 (12, 'Batería que se descarga'),
 (13, 'Cascabeleo (detonación)')
on conflict (id) do nothing;

-- ---------- Codigos OBD-II ----------
insert into public.kb_dtc (code, description) values
 ('P0300', 'Fallo de encendido aleatorio o múltiple'),
 ('P0301', 'Fallo de encendido en el cilindro 1'),
 ('P0302', 'Fallo de encendido en el cilindro 2'),
 ('P0303', 'Fallo de encendido en el cilindro 3'),
 ('P0304', 'Fallo de encendido en el cilindro 4'),
 ('P0171', 'Mezcla demasiado pobre (banco 1)'),
 ('P0172', 'Mezcla demasiado rica (banco 1)'),
 ('P0420', 'Eficiencia del catalizador por debajo del umbral (banco 1)'),
 ('P0101', 'Sensor MAF: rango o rendimiento'),
 ('P0102', 'Sensor MAF: señal baja'),
 ('P0106', 'Sensor MAP: rango o rendimiento'),
 ('P0117', 'Sensor de temperatura del refrigerante: señal baja'),
 ('P0121', 'Sensor de posición de mariposa (TPS): rango o rendimiento'),
 ('P0128', 'Temperatura del refrigerante por debajo del termostato'),
 ('P0133', 'Sonda lambda banco 1 sensor 1: respuesta lenta'),
 ('P0134', 'Sonda lambda banco 1 sensor 1: sin actividad'),
 ('P0325', 'Sensor de detonación: falla de circuito'),
 ('P0335', 'Sensor de posición del cigüeñal: falla de circuito'),
 ('P0340', 'Sensor de posición del árbol de levas: falla de circuito'),
 ('P0401', 'Flujo de recirculación de gases (EGR) insuficiente'),
 ('P0442', 'Sistema EVAP: fuga pequeña detectada'),
 ('P0505', 'Sistema de control de ralentí: falla'),
 ('P0562', 'Tensión del sistema baja')
on conflict (code) do nothing;

-- ---------- Codigo -> falla (pseudo-conteos) ----------
insert into public.kb_dtc_fault (dtc, fault_id, weight)
select c, f, w
from unnest(array['P0301','P0302','P0303','P0304']) as c,
     (values (2,6),(1,5),(3,3),(21,1.5)) as v(f,w)
on conflict do nothing;

insert into public.kb_dtc_fault (dtc, fault_id, weight) values
 ('P0300',1,6), ('P0300',2,5), ('P0300',3,3), ('P0300',4,3), ('P0300',6,2), ('P0300',21,1.5),
 ('P0171',4,6), ('P0171',5,5), ('P0171',6,2), ('P0171',7,2), ('P0171',3,2), ('P0171',9,1.5), ('P0171',23,1),
 ('P0172',3,4), ('P0172',5,3), ('P0172',9,3), ('P0172',11,2), ('P0172',18,1.5), ('P0172',25,2),
 ('P0420',8,7), ('P0420',9,3), ('P0420',24,2),
 ('P0101',5,6), ('P0101',4,3), ('P0101',25,2),
 ('P0102',5,5), ('P0102',22,3),
 ('P0106',23,6), ('P0106',4,3),
 ('P0117',11,6), ('P0117',22,2),
 ('P0121',15,6), ('P0121',22,2),
 ('P0128',12,7), ('P0128',11,2),
 ('P0133',9,7), ('P0133',24,1.5),
 ('P0134',9,6), ('P0134',22,3),
 ('P0325',20,6), ('P0325',22,3),
 ('P0335',13,6), ('P0335',22,3),
 ('P0340',14,6), ('P0340',22,3),
 ('P0401',10,7), ('P0401',22,1),
 ('P0442',17,6), ('P0442',18,3),
 ('P0505',16,6), ('P0505',15,4), ('P0505',4,3),
 ('P0562',19,7), ('P0562',22,2)
on conflict do nothing;

-- ---------- Sintoma -> falla ----------
insert into public.kb_symptom_fault (symptom_id, fault_id, weight) values
 (1,16,4), (1,15,3), (1,4,4), (1,1,2), (1,2,2), (1,5,2), (1,3,2),
 (2,2,3), (2,1,3), (2,3,2), (2,7,3), (2,6,3), (2,5,2), (2,15,2),
 (3,8,3), (3,7,3), (3,6,3), (3,1,2), (3,5,2), (3,10,1),
 (4,9,3), (4,3,2), (4,1,2), (4,5,2), (4,11,2), (4,12,2),
 (5,11,3), (5,6,2), (5,3,2), (5,19,3), (5,1,2), (5,13,2),
 (6,16,4), (6,15,3), (6,4,3), (6,13,2), (6,10,3),
 (7,3,4), (7,5,2), (7,9,2), (7,11,2), (7,25,3),
 (8,3,3), (8,18,2), (8,17,2),
 (9,12,3), (9,11,2),
 (10,12,5), (10,11,2),
 (11,4,5), (11,23,1),
 (12,19,6), (12,22,2),
 (13,20,3), (13,21,1), (13,1,2)
on conflict do nothing;

-- ---------- Pruebas para confirmar (difficulty: 1 facil, 2 media, 3 dificil) ----------
insert into public.kb_tests (fault_id, description, difficulty)
select v.f, v.d, v.n from (values
 (1,'Retirar las bujías y revisar electrodos, desgaste y depósitos',1),
 (1,'Verificar luz de electrodo y grado térmico según el fabricante',1),
 (2,'Intercambiar la bobina del cilindro afectado con la de otro cilindro y ver si el código se mueve',1),
 (2,'Medir resistencia primaria y secundaria de la bobina',2),
 (3,'Escuchar el chasquido de cada inyector con un estetoscopio',1),
 (3,'Medir la resistencia del inyector y compararla con la del resto',2),
 (3,'Prueba de caudal y estanqueidad en banco',3),
 (4,'Inspeccionar mangueras de vacío y múltiple de admisión en busca de grietas',1),
 (4,'Prueba de humo en la admisión',2),
 (5,'Limpiar el sensor MAF con limpiador específico y volver a probar',1),
 (5,'Comparar el caudal en vivo (g/s) en ralentí con el valor del fabricante',2),
 (6,'Medir la presión de combustible con manómetro (carga y retención)',2),
 (6,'Medir el caudal de la bomba',2),
 (7,'Reemplazar el filtro si superó el kilometraje recomendado',1),
 (7,'Medir la presión antes y después del filtro',2),
 (8,'Comparar las sondas lambda antes y después del catalizador con el scanner',2),
 (8,'Medir la diferencia de temperatura entre entrada y salida del catalizador',2),
 (8,'Verificar la contrapresión de escape',3),
 (9,'Graficar la señal de la sonda en vivo: debe oscilar rápido en lazo cerrado',2),
 (9,'Medir la resistencia del calefactor de la sonda',2),
 (10,'Aplicar vacío a la válvula EGR y ver si el motor se ahoga en ralentí',2),
 (10,'Retirar la válvula y revisar carbonilla en ella y en los conductos',2),
 (11,'Comparar la temperatura en vivo con un termómetro infrarrojo',1),
 (11,'Medir la resistencia del sensor en frío y en caliente',2),
 (12,'Verificar que el motor llegue a 85–95 °C en un tiempo razonable',1),
 (12,'Probar el termostato en agua caliente y ver a qué temperatura abre',2),
 (13,'Medir resistencia del sensor y revisar entrehierro y conector',2),
 (13,'Revisar la señal con osciloscopio',3),
 (14,'Medir resistencia del sensor y revisar conector y alimentación',2),
 (14,'Revisar la señal con osciloscopio y verificar el sincronismo',3),
 (15,'Limpiar el cuerpo de mariposa y comprobar que se mueva libremente',1),
 (15,'Ver el TPS en vivo de 0 a 100 % sin saltos',2),
 (16,'Limpiar la válvula IAC y su conducto',1),
 (16,'Probar la apertura con el test de actuadores del scanner',2),
 (17,'Verificar que la tapa cierre con clic y que la junta esté en buen estado',1),
 (17,'Reemplazar la tapa, borrar el código y probar',1),
 (18,'Activar la válvula con el test de actuadores y escuchar que funcione',1),
 (18,'Verificar que no pase aire con la válvula sin alimentar',2),
 (19,'Medir la tensión de batería en reposo (≈12,6 V) y con el motor en marcha (13,8–14,7 V)',1),
 (19,'Prueba de carga de batería y de salida del alternador',2),
 (20,'Revisar el torque de montaje y el conector del sensor',1),
 (20,'Medir la señal del sensor golpeando levemente el block cerca de él',2),
 (21,'Prueba de compresión por cilindro',2),
 (21,'Prueba de fugas por cilindro (leak-down)',3),
 (22,'Revisar conectores, pines y mazo de cables del sensor',1),
 (22,'Medir continuidad y masa del circuito',2),
 (23,'Comparar la presión absoluta en vivo con la atmosférica, con el motor apagado',1),
 (23,'Medir la alimentación de 5 V y la señal del sensor',2),
 (24,'Inspeccionar el escape en busca de hollín y fugas con el motor en marcha',1),
 (24,'Prueba con humo o tapando brevemente la salida del escape',2),
 (25,'Revisar el filtro de aire y cambiarlo si está sucio',1)
) as v(f, d, n)
where not exists (select 1 from public.kb_tests t where t.fault_id = v.f and t.description = v.d);

-- Ajusta las secuencias porque cargamos ids a mano
select setval(pg_get_serial_sequence('public.kb_faults','id'),    (select max(id) from public.kb_faults));
select setval(pg_get_serial_sequence('public.kb_symptoms','id'),  (select max(id) from public.kb_symptoms));
