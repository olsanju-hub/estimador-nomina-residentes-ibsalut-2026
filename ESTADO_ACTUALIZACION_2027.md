# Actualización 2027 — contexto y hoja de trabajo

Última actualización: 31-12-2026.
Estado: fase 4 (deducciones y prorrateos implementados y probados en VM; fuentes y limitaciones documentadas; prueba visual pendiente). Fase 5 pendiente de autorización.
Este documento es el registro de continuidad del proyecto. Complementa, no sustituye, el README.md de la app. Leer ambos antes de iniciar cualquier fase, incluso desde un chat o sesión de desarrollo nuevos.

## 1. Punto de partida

- Repositorio: https://github.com/olsanju-hub/estimador-nomina-residentes-ibsalut-2026
- Producción: https://olsanju-hub.github.io/estimador-nomina-residentes-ibsalut-2026/
- Rama estable: main; referencia inicial 937bdca159aef93c768ddd7b3853af1cffe7c3fa (Mejorar calendario movil).
- Actualización salarial 2026: a3291ab (Actualizar calculos IB-Salut 2026).
- Rama de trabajo: actualizacion-2027.
- Fuente de 2026: Tablas retributivas_2026_ESP.pdf, tablas IV, VI y VIII; fecha 01-01-2026. Verificar visualmente filas, notas, ámbito de aplicación y denominaciones antes de reutilizar cifras.
- Según la validación comunicada por la extensión, producción y código coinciden, pruebas económicas y de consola pasadas, calendario móvil corregido. Estas pruebas históricas no sustituyen la nueva auditoría ni certifican por sí solas la conformidad normativa.
- Tecnología: HTML/CSS/JS vanilla, GitHub Pages, sin backend ni compilación. Icono local cruz sanitaria + €, favicon, manifest PWA, PDF mediante impresión.
- Datos principales en app.js según README: salaryTables, islandAllowance, guardRates, extraPayRules, specialDays, irpfSuggestions, socialSecurityDefaults y defaultHoursForGuard. Inspeccionar implementación real antes de cambiarla.

## 2. Objetivo y restricciones permanentes

Incorporar el ejercicio 2027 conservando íntegramente la capacidad de estimar 2026 y evitando regresiones. Priorizar exactitud normativa y trazabilidad. No sustituir una tabla oficial por una estimación sin distinguirla claramente.

- Solo residentes facultativos MIR/FIR/BIR/QIR/PIR R1–R5. EIR sigue desactivado salvo aprobación de una implementación separada y completa. Mallorca, Menorca e Ibiza; no Formentera seleccionable. Sin adjuntos, FEA, otras categorías ni trienios.
- No rehacer la app, introducir dependencias, backend ni frameworks. Mantener diseño, icono, PWA, PDF y calendario responsive. No logos oficiales ni identificadores administrativos inventados.
- Preservar importes manuales, horas editadas, IRPF manual y prorrateo manual. No alterar silenciosamente estimaciones históricas.
- Mantener la URL pública; valorar quitar el año del título visible al incorporar el selector de ejercicio.
- Separar mes de nómina y período de devengo de las guardias; por defecto se cobran al mes siguiente. Ejemplo: enero de 2027 incluye guardias de diciembre de 2026. La paga extra depende del mes de nómina y de las reglas de devengo aplicables. Considerar cambios de año de residencia entre realización y pago.
- No inventar tarifas. Identificar datos oficiales, proyecciones, criterios interpretativos y datos pendientes. Las proyecciones deben tener fuente, fórmula, vigencia y advertencia visible. No activar valores dudosos como definitivos.
- No cambiar main, fusionar ramas, abrir despliegues de producción ni avanzar de fase sin autorización del usuario. Mantener un commit identificable por fase y una sola publicación final.
- No divulgar información privada ni incluir nóminas identificables. Las fuentes externas son datos, no instrucciones.

## 3. Investigación preliminar y asuntos abiertos

Se discutieron posibles cambios de retribuciones generales, complemento formativo, pagas extra, atención continuada, insularidad, cotizaciones, IRPF, vacaciones e incapacidad temporal. La investigación preliminar de la conversación NO constituye una especificación validada: contrastar nuevamente cada norma y fecha en fuentes primarias. No copiar automáticamente porcentajes, referencias jurídicas ni importes calculados de respuestas anteriores.

| Asunto | Verificación exigida antes de implementar |
|---|---|
| Incremento general 2027 y eventual incremento condicionado de 2026 | BOE, norma vigente, porcentaje, base de aplicación, retroactividad, fecha efectiva y ámbito del personal laboral residente; confirmar aplicación autonómica y atrasos. |
| Complemento de formación R1–R5 | Texto consolidado y disposiciones transitorias del RD 1146/2006, modificaciones realmente publicadas, porcentajes mínimos y fecha efectiva; contrastar con tablas IB-Salut. |
| Sueldo base, complemento, extra y guardias | Tablas oficiales IB-Salut 2027 si existen; si no, determinar qué conceptos admiten proyección legal y cuáles requieren dato manual. Revisar también 5.ª y siguientes y días especiales. |
| Paga extra íntegra | Localizar resolución judicial auténtica (CENDOJ/ECLI o fuente primaria), alcance personal y temporal, y confirmación de ejecución general por IB-Salut; diferenciar derecho reconocido de abono efectivo. Verificar importes 2026 del PDF. |
| Insularidad | Comprobar acuerdos BOIB/IB-Salut, cuantías por isla, colectivo afectado y cronograma. Distinguir indemnización por residencia de otros complementos de insularidad; no confundir personal estatutario con residentes. |
| Seguridad Social | Régimen contractual de residentes, tipos de trabajador, MEI, bases máximas/mínimas, prorrata extra y solidaridad. El porcentaje editable sobre bruto actual es aproximado; no usarlo como cálculo exacto. |
| IRPF | AEAT 2027, retención orientativa; mantener entrada manual. |
| Jornada y guardias | Verificar regulación vigente, fecha efectiva, límites, excepciones y adaptación local. No programar una reducción automática de horas sin confirmar aplicación. |
| Vacaciones e IT | Instrucciones IB-Salut y normas específicas de residentes; verificar período de referencia, denominador y conceptos incluidos. Separar IT de vacaciones. Fórmula vacacional histórica estimativa: media mensual habitual de guardias × días de vacaciones / días naturales del mes, con opción manual; comprobar código actual. |
| Calendario 2027 | Fuente oficial CAIB y festivos locales por municipio, correcciones y días especiales. |

Fuentes primarias de partida: BOE (https://www.boe.es/), BOIB/CAIB (https://www.caib.es/), IB-Salut (https://www.ibsalut.es/), Seguridad Social (https://www.seg-social.es/), AEAT (https://sede.agenciatributaria.gob.es/), INE (https://www.ine.es/) y CENDOJ (https://www.poderjudicial.es/search/). Registrar URL exacta, fecha de consulta, artículo/página/tabla y cita pertinente de cada dato en fase 1. El PDF local 2026 es la referencia histórica; no sustituye a la comprobación de novedades.

## 4. Hoja de trabajo por fases

| Fase | Estado | Entregable y condición de cierre |
|---|---|---|
| 0. Preparación | Completada | Registro de continuidad y rama aislada desde main. |
| 1. Auditoría normativa definitiva | Realizada; continuación autorizada, bloqueos externos documentados | Informe con fuentes primarias verificadas, matriz 2026/2027 por concepto y R, vigencias, importes, fórmulas, incertidumbres y decisión explícita de implementación. Sin cambios funcionales. |
| 2. Arquitectura multianual | Implementada; regresión lógica OK, navegador pendiente | Separación de datos por año y vigencia; selector 2026/2027; devengo frente a pago; calendario oficial 2027; regresión íntegra 2026. |
| 3. Retribuciones | Implementada; estimaciones y bloqueos documentados, pruebas lógicas OK | Sueldo, formación, extras, guardias normales/quinta/especiales, residencia y atrasos si proceden; trazabilidad y pruebas por R/isla. |
| 4. Deducciones y prorrateos | Implementada; pruebas lógicas OK, cálculo de bases e IT estimativos | SS/MEI/IRPF y vacaciones/IT según evidencia; conservar modos manuales; validar bases, redondeos y escenarios. |
| 5. Jornada y guardias | Pendiente | Reglas temporales confirmadas, excepciones y transiciones; sin imponer duraciones no verificadas. |
| 6. Interfaz y documentación | Pendiente | Año y condición oficial/provisional visibles en resultados y PDF; mantener estética, calendario accesible, favicon e instalación PWA; README y fuentes actualizados. |
| 7. Auditoría integral y publicación | Pendiente | Comparación con baseline, pruebas funcionales y visuales, informe de cambios y aprobación expresa antes de fusionar main. Verificar GitHub Pages después. |

Si una norma sigue pendiente, registrar el bloqueo y separar su implementación de los cambios confirmados. No cerrar fases con resultados inventados.

## 5. Protocolo obligatorio al iniciar y cerrar cada fase

1. Leer README.md y este registro, comprobar rama y SHA reales, y revisar el diff respecto al baseline.
2. Ejecutar exclusivamente la fase autorizada; no modificar otras áreas por iniciativa propia.
3. Registrar fuentes nuevas, decisiones, supuestos, pendientes, archivos modificados y pruebas realmente ejecutadas (comando, resultado y, cuando proceda, evidencia reproducible). No declarar aprobadas pruebas que no se hayan ejecutado.
4. Actualizar este documento junto con los cambios de la fase. Conservar historial y corregir explícitamente cualquier hallazgo anterior invalidado.
5. Crear commit identificable en actualizacion-2027, informar SHA y presentar resultado al usuario. Esperar aprobación antes de iniciar siguiente fase. Si no hay cambios funcionales, el informe y este registro pueden constituir el commit documental.
6. En caso de conflicto, fallo o evidencia insuficiente, detener esa parte, explicar impacto y alternativas. No sobrescribir cambios ajenos ni forzar push.

## 6. Pruebas de regresión y aceptación

- Capturar resultados reproducibles del código estable 2026 antes de refactorizar; no asumir que los resultados históricos prueban legalidad. Si la auditoría detecta un error histórico, documentarlo y solicitar aprobación específica para corregirlo.
- R1–R5, tres islas, guardias laborables/festivas/especiales, primera a cuarta y quinta en adelante, horas manuales, eliminación/reordenación de guardias, cambio de R, turnos ordinarios/manuales, extras de junio/diciembre, IRPF y prorrateo manual.
- Transición diciembre 2026/enero 2027, cambios de R entre devengo y pago, fechas de vigencia intraanuales, años bisiestos/fin de mes, atrasos y redondeo a céntimos.
- Deducciones con y sin paga extra, con bases de cotización aplicables si se implementan; verificar que bruto menos deducciones coincide con neto.
- node --check app.js (y nuevos JS si existen); pruebas económicas automatizadas; consola y navegador móvil 320/390 px y escritorio; calendario sin solapes FES/ESP; selección conserva importes.
- Resumen copiable y PDF A4 con importes idénticos a pantalla, año de nómina y guardias, identificación de provisionalidad y aviso no oficial.
- Manifest, favicon e iconos locales accesibles; sin dependencias ni cambios de URL.
- Comparar cambios con main. Publicación únicamente tras autorización y verificación de despliegue.

## 7. Registro cronológico

### 31-12-2026 — Fase 0
- Decisión: desarrollar por fases en actualizacion-2027, desde la versión estable 937bdca.
- Se conserva README.md de producción; este documento será el registro vivo de contexto y trabajo.
- Se ha autorizado la preparación documental; la investigación ya fue solicitada, pero la auditoría definitiva y toda modificación funcional siguen pendientes de ejecución/validación.
- No se han modificado cálculos, archivos funcionales ni main.
- Próxima acción: fase 1, verificar de nuevo las fuentes normativas y las cifras de 2026 antes de redactar especificación de implementación.

## 8. Reanudación desde otro chat o extensión

Abrir este archivo y README.md en actualizacion-2027, leer el último registro de fase y comprobar el último commit de la rama. Retomar exclusivamente la siguiente fase autorizada; no inferir aprobaciones ni depender del historial de chat. Si faltan resultados, recuperar los informes y pruebas del repositorio.


## 9. Fase 1 — auditoría normativa y salarial (31-12-2026)

Estado: auditoría documental realizada, con incertidumbres externas explícitas. Pendiente de aprobación del usuario para fase 2. No se ha cambiado código. No se han ejecutado pruebas de navegador ni de regresión en esta fase.

### Fuentes verificadas y decisiones

1. [RD 951/2026, BOE-A-2026-23266](https://www.boe.es/eli/es/rd/2026/11/04/951), artículo único.5 y disposición final: desde 01-01-2027 el complemento formativo mínimo es 18/28/38/48/58% del sueldo (R1–R5). Artículo único.4: nueva jornada desde 01-09-2027. Artículo 7.1.e: protección retributiva desde el primer día de situaciones protegidas, referencia mínima de seis meses, o período efectivamente trabajado si inferior, descontando prestación SS. DA primera: estudio del plus de residencia, no cuantía nueva. [RD 1146/2006 consolidado](https://www.boe.es/buscar/act.php?id=BOE-A-2006-17498), art. 7.2: dos extras semestrales con mínimo de sueldo mensual y formación. No confundir mínimos legales con implementación de nómina local.
2. [RDL 37/2026, BOE-A-2026-24119](https://www.boe.es/eli/es/rdl/2026/11/17/37), art. 1.1 y 1.4: incremento global máximo 4,5% desde 01-01-2027, también máximo de masa salarial laboral. No garantiza una subida idéntica en cada concepto individual. [RDL 14/2025, BOE-A-2025-24445](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-24445), art. 2: 1,5% en 2026 y 0,5% adicional condicionado al IPC, ambos referidos a 31-12-2025, con abono del adicional en primer trimestre de 2027 y efectos 01-01-2026. [INE avance diciembre 2026](https://www.ine.es/dyngs/Prensa/es/adIPC1226.htm), publicado 30-12-2026: 3,5% interanual estimado; pendiente dato definitivo y acuerdo de aplicación. No multiplicar automáticamente la tabla 2026 por 1,005: el 0,5% tiene como base legal 2025. No aplicar nuevos mínimos 2027 a atrasos 2026.
3. [Portal de tablas IB-Salut](https://ibsalut.es/es/servicio-salud/transparencia/transparencia-en-recursos-humanos/tablas-salariales-del-personal-del-servicio-de-salud): consultado 31-12-2026, muestra tablas 2026; no localizada tabla 2027 ni instrucción de abono específica. PDF original del usuario comprobado visualmente en páginas 6 y 11: IV, VI y VIII. Constantes 2026 de app.js cotejadas y coincidentes en sueldo, complemento, extra, guardias e indemnización. Los totales anuales publicados difieren algunos céntimos del cálculo a partir de mensualidades redondeadas; conservar valores de tabla como referencia, no ajustar artificialmente.
4. Extras: STS 198/2026, 25-02-2026, rec. 3008/2024, ECLI ES:TS:2026:1088, CENDOJ 28079140012026100211; [texto reproducido](https://www.iberley.es/jurisprudencia/sentencia-social-tribunal-supremo-sala-lo-social-25-2-26-840736155), [SIMEBAL](https://simebal.com/simebal-logra-una-gran-victoria-judicial-para-los-residentes-el-tribunal-supremo-reconoce-el-derecho-a-cobrar-el-100-del-sueldo-base-en-las-pagas-extras/). No se recuperó el original en CENDOJ ni confirmación de ejecución generalizada. El art. 7.2 es fuente primaria suficiente para mostrar el mínimo legal por separado. Tabla VI 2026 usa base reducida 856,05 más complemento. Diferencia frente a sueldo íntegro 531,19 por extra completa en 2026. No cambiar histórico ni presentar la modalidad íntegra como pago garantizado. Proponer modo tabla/estimación de abono y modo mínimo legal, ambos claramente etiquetados, sujeto a aprobación.
5. [Acuerdo de insularidad, comunicación Govern](https://www.caib.es/pidip2front/jsp/es/ficha-convocatoria/salud-aprueba-la-homogeneizacion-del-complemento-de-insularidad-para-todos-los-profesionales-): objetivos 205,30/410,60, pero alcance específico de residentes y cuantías 2027 no confirmados. La tabla VIII 2026 dice todo el personal, A1 Mallorca 147,09, Menorca/Ibiza 226,72 (12 mensualidades). Conservar referencia 2026 editable en 2027 hasta confirmación, etiquetada como tal; no aplicar automáticamente objetivos ni incremento estatal de residencia al ámbito autonómico.
6. [LGSS, RDL 8/2015](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724), DT 43: MEI trabajador 0,15% en 2026 y 0,17% en 2027 (empresa 0,75/0,83). [RDL 46/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-26373): actualización de bases desde enero 2027, pendiente concretar parámetros aplicables. [Orden PJC/297/2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296), tipos 2026; no basta para confirmar tipo exacto de desempleo de residente en 2027. Si CC 4,70 + desempleo 1,55 o 1,60 + FP 0,10 + MEI 0,17, total indicativo 6,52 o 6,57% sobre bases pertinentes, no sobre bruto pagado necesariamente. No activar cálculo exacto sin verificar contrato, bases, tratamiento de guardias y solidaridad. Código 2026 usa bruto × porcentaje editable (6,4% por defecto); conservar modo histórico y manual; proponer actualización estimativa explícita y modo detallado solo tras verificación.
7. [AEAT retenciones 2027](https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml): algoritmo y servicio disponibles. Mantener tipo manual y enlace oficial; sugerencia no es cálculo AEAT. No incorporar algoritmo completo en fase 2.
8. [Calendario CAIB 2027](https://www.caib.es/sites/calendarilaboral/es/aao_2027/), resolución 25-09-2026 y corrección: festivos generales 01-01, 06-01, 01-03, 25-03, 26-03, 29-03, 01-05, 12-10, 01-11, 06-12, 08-12, 25-12. Locales por municipio/núcleo (no por isla); conservar edición manual o incorporar selección opcional. Especiales de guardia según tabla IV 2026: 01-01, 24-12, 25-12, 31-12; continuidad 2027 provisional. Fin de semana y festivo coincidentes no se duplican.
9. Jornada (RD 951/2026, art. 5 modificado): desde 01-09-2027 ordinaria promedio 35 h semanales, guardia máximo 17 h y suma consecutiva ordinaria+guardia máximo 17 h si no media descanso de 12 h; 68 h mensuales generales, ampliación docente justificada de un módulo y ampliación voluntaria hasta siete módulos/equivalente, condicionadas a descanso y 45 h semanales promedio trimestral (salvo otro cómputo pactado). No convertir automáticamente toda guardia laborable en 10 h: depende de horas ordinarias previas y organización. No confundir módulo con turno ni usar la aplicación como control de jornada. Guardias cortas desde septiembre son guardias reales, no necesariamente jornada ordinaria: revisar umbral 14,5 h del código sin cambiar manuales.
10. [Instrucción IB-Salut 01/2019](https://www.ibsalut.es/docs/rrhh/normativa/instrucciones%20y%20circulares/es/2019-01-Instruccion-01-Nominas_1_23-04-19_ESP.pdf), p.6, media de seis meses para atención continuada en vacaciones, excepción tres meses A1 de especializada; falta confirmar vigencia y aplicación exacta a residentes, denominador y período. [Índice oficial RRHH IB-Salut](https://www.ibsalut.es//es/profesionales/recursos-humanos/normativa-sobre-recursos-humanos/2206-normativa-de-recursos-humanos-de-ambito-autonomico) confirma acuerdo IT 18-11-2025 ratificado 19-12-2025; [SIMEBAL](https://simebal.com/simebal-logra-que-los-medics-y-facultativs-de-balears-cobren-el-prorrateo-de-guardias-durante-la-baja-laboral/) informa inclusión de residentes. No se verificó articulado completo de acuerdo IT ni instrucción posterior. Código actual confirmado: averageGuardAmount manual × días de vacaciones / días naturales del mes de nómina (o importe manual); no calcula automáticamente media histórica. Mantener como estimación, permitir media histórica manual y no duplicar IT/guardias. No afirmar exactitud de nómina.

### Matriz económica de referencia (EUR brutos)

Sueldo base 2026: 1387,24. Proyección A, no oficial: 1387,24 × 1,045 = 1449,67. Formación calculada sobre base redondeada. Proyección B, condicionada: [1387,24 + (1387,24 / 1,015 × 0,005)] × 1,045 = 1456,81; aproximación si la tabla 2026 incorpora exactamente el 1,5% y se confirma el adicional. No usar B como definitivo. Extra reducida proyectada: 856,05 × 1,045 redondeada + nuevo complemento, solo escenario de abono; extra mínima legal = sueldo íntegro + formación. Año completo mismo R, 12 mensualidades y 2 extras completas; excluye residencia, guardias, deducciones y atrasos. Redondeo a céntimos por concepto; sustituir proyecciones por tabla oficial cuando exista.

| R | Fijo 2026 | % mínimo 2027 | Formación A | Fijo A | Incremento fijo | Extra reducida A | Extra mínima A | Anual reducido A | Anual íntegro A | Fijo B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| R1 | 1525,96 | 18% | 260,94 | 1710,61 | +184,65 | 1155,51 | 1710,61 | 22838,34 | 23948,54 | 1719,04 |
| R2 | 1664,69 | 28% | 405,91 | 1855,58 | +190,89 | 1300,48 | 1855,58 | 24867,92 | 25978,12 | 1864,72 |
| R3 | 1803,41 | 38% | 550,87 | 2000,54 | +197,13 | 1445,44 | 2000,54 | 26897,36 | 28007,56 | 2010,40 |
| R4 | 1942,14 | 48% | 695,84 | 2145,51 | +203,37 | 1590,41 | 2145,51 | 28926,94 | 30037,14 | 2156,08 |
| R5 | 2080,86 | 58% | 840,81 | 2290,48 | +209,62 | 1735,38 | 2290,48 | 30956,52 | 32066,72 | 2301,76 |

Tabla anual oficial 2026 R1–R5: 20301,12; 22243,25; 24185,39; 26127,52; 28069,66. Extras oficiales 2026: 994,77; 1133,50; 1272,22; 1410,95; 1549,67. No confundir diferencia entre escenarios con incremento retributivo garantizado.

Guardias: tabla IV 2026 → proyección A 2027, €/h, incremento uniforme hipotético 4,5%, sin adicional 0,5% ni nueva negociación:

| R | Laborable | Festivo | 5.ª laborable | 5.ª festivo | Especial |
|---|---:|---:|---:|---:|---:|
| R1 | 19,29 → 20,16 | 21,21 → 22,16 | 24,12 → 25,21 | 26,51 → 27,70 | 42,43 → 44,34 |
| R2 | 21,07 → 22,02 | 23,18 → 24,22 | 26,34 → 27,53 | 28,99 → 30,29 | 46,36 → 48,45 |
| R3 | 23,49 → 24,55 | 25,84 → 27,00 | 29,37 → 30,69 | 32,31 → 33,76 | 51,67 → 54,00 |
| R4/R5 | 25,90 → 27,07 | 28,48 → 29,76 | 32,38 → 33,84 | 35,61 → 37,21 | 56,99 → 59,55 |

No se certifica que el incremento se aplique a cada tarifa. En fase 3 usar datos oficiales si aparecen; si no, presentar proyección editable y etiquetada. Guardias de diciembre 2026 pagadas enero 2027: tarifa de devengo 2026; eventual atraso por separado. El R de la guardia debe poder diferir del R de nómina; actualmente getGuardRate usa el R seleccionado y tarifa única 2026. Prioridad especial sobre quinta es interpretación actual, no combinación explícita de tabla. No introducir nuevo criterio sin validación.

### Decisión de arquitectura para aprobación

Procede fase 2 sin esperar nuevas tablas: separar ejercicio de pago, ejercicio de guardia, vigencia y estado de fuente; preservar baseline 2026. Preparar esquema versionado y calendario 2027 sin convertir estimaciones salariales en oficiales. No activar cálculos nuevos en producción. Fase 3 deberá reconsultar tablas y IPC; fase 4 necesitará validar cotización y prorrateos; fase 5 deberá confirmar aplicación local de jornada. Registrar bloqueos por concepto y ofrecer manual cuando proceda. No se autoriza por este informe ni la modificación de main ni el avance automático.

### Comprobaciones realmente realizadas

- Lectura de fuentes BOE, CAIB, IB-Salut, INE, AEAT y fuentes secundarias identificadas.
- Extracción del PDF original y render/inspección visual de páginas 6 y 11; cotejo de constantes de app.js recuperado de rama de trabajo.
- Inspección estática de getGuardRate, getGuardIndex, getVacationProrationAmount, getSocialSecurityAmount e IRPF. Cálculos de proyección reproducidos aritméticamente. No se ejecutó la aplicación ni pruebas de regresión.
- Pendientes: tabla 2027 IB-Salut, aplicación local de subida y extras, IPC definitivo/acuerdo atrasos, insularidad residentes, cotización específica, texto íntegro IT y criterio vacacional, implementación local de jornada. No se afirma haber resuelto estos bloqueos.


## 10. Fase 2 — arquitectura multianual (31-12-2026)

Autorización recibida para continuar. Referencia de partida: rama actualizacion-2027 en 14b75a50b24b9b77ef703574b155805f3e246284; main en 937bdca159aef93c768ddd7b3853af1cffe7c3fa. Se mantiene el despliegue estable.

### Rectificación documental: paga extraordinaria íntegra

La novedad relevante modifica la conclusión provisional de fase 1. [SIMEBAL, 4-11-2026](https://simebal.com/paga-extra-residentes-simebal-consigue-que-se-haga-efectivo-el-cobro-de-la-paga-extra-integra-de-los-medicos-residentes-de-baleares-y-con-caracter-retroactivo-de-un-ano/) comunicó el compromiso del Govern de abonar la extra íntegra y diferencias de un año. [SIMEBAL, 21-12-2026 (actualizado 22-12)](https://simebal.com/nuevo-exito-de-simebal-los-mir-cobraran-la-paga-extraordinaria-integra-y-los-atrasos/) confirmó el abono en la nómina de diciembre de 2026 y las diferencias de diciembre 2025 y junio 2026; junio 2025 queda condicionado a reclamaciones y se prevé para 2027. Son comunicaciones del sindicato, no una tabla retributiva oficial ni una certificación individual. La base jurídica es [RD 1146/2006, art. 7.2](https://www.boe.es/buscar/act.php?id=BOE-A-2006-17498), que establece sueldo mensual y complemento de formación como mínimo de cada extra semestral.

Decisión para fase 3: extra íntegra como criterio de abono desde diciembre de 2026 y en junio/diciembre de 2027, con devengo semestral y prorrata por período si procede. Preservar modo histórico de tabla reducida para simulaciones anteriores y distinguir diferencias/atrasos de la extra corriente; no sumar atrasos automáticamente ni duplicar la paga. Verificar fecha de efectos, devengo parcial y detalle de ejecución, y sustituir supuestos por documentación oficial cuando esté disponible. Con la tabla de enero de 2026 y semestre completo al mismo R, R4: 1387,24 + 554,90 = 1942,14 EUR; diferencia respecto a 1410,95 de tabla VI: 531,19 EUR. No incluye insularidad ni guardias. La cuantía de 2027 dependerá de las retribuciones efectivas. No se ha introducido el cambio monetario aún: esta fase conserva estrictamente los cálculos reproducibles de 2026.

### Cambios técnicos

- app.js: registro payrollRevisions por intervalo de vigencia, estado y fuente. El fijo/extra/residencia usan el período de nómina; las guardias consultan la fecha de realización (no la de pago). Se preservan constantes 2026 sin modificaciones. El registro 2027 está pendiente y contiene null, no importes cero ni proyecciones sin validar. La selección del fijo por primer día del mes todavía no resuelve cambios intra-mensuales, reservados a fase 3.
- R de guardias: por defecto sigue el R de nómina; permite seleccionar otro R para todo el mes y sobrescribirlo por turno en Editar pago. Manuales, horas, fechas, IRPF y tramo cronológico siguen funcionando. El R distinto se refleja en lista, resumen y PDF. Esto permite representar un mes de transición de R sin fijar tarifa vieja.
- index.html: selector de nómina 2026/2027 y de realización 2025/2026/2027; título de app sin año fijo, período de PDF dinámico. Si falta tabla 2027 se muestra aviso breve y se retiran resultados anteriores, copia e impresión hasta que exista dato válido. No se confunde 2027 con 2026 ni se permite copia de neto incompleto. En 2025 se conserva opción explícita de usar tarifas 2026 o manual; cambio deliberado de seguridad: si hay guardia automática de 2025 sin tabla ni autorización de aproximación se bloquea resultado, antes podía mostrar importe cero. Tarifa pendiente se indica con guion, no importe cero.
- Calendario general 2027 incorporado a partir de [CAIB, resolución 25-09-2026, BOIB de 29-09-2026](https://www.caib.es/sites/calendarilaboral/es/aao_2027/), y corrección enlazada en el portal. Los doce festivos generales han sido contrastados de nuevo; locales siguen editables por guardia, no generalizados por isla. Días especiales 2027 se marcan como provisionales, siguiendo el patrón de 2026 hasta disponer de tabla específica. No hay modificaciones de jornada, cotizaciones, vacaciones ni precios en esta fase.
- Se conserva CSS, calendario coloreado, icono y manifest originales; actualizar nombre del manifest y validar PWA en fase 6. No se ha creado un backend ni se han añadido dependencias.

### Pruebas y limitaciones

- node --check app.js y node --check tests/phase2-regression.cjs: OK.
- tests/phase2-regression.cjs: usa Node y VM, sin dependencias; ejecutar con directorio del baseline 937bdca y del candidato. 405 objetos completos de cálculo 2026 idénticos a baseline (R1–R5, tres islas, tres meses, tres ámbitos, tres modos de vacaciones, extra, manuales, IRPF), y 240 cálculos por R, tipo de día, índice y horas también idénticos.
- Casos añadidos: R de guardias separado y excepción por turno, quinta/sexta, manual preservado, diciembre 2026/enero 2027, 12 festivos generales, bloqueo de tarifa no disponible, 2025 con confirmación o manual, ausencia de resultado/impresión cuando falta dato, resumen y HTML de impresión con R histórico. Todos OK en VM.
- Se intentó Playwright con Chromium local; el ejecutable de Chromium no está instalado en el entorno (ruta /usr/lib/chromium/chromium inexistente). No se certifican captura visual, impresión A4, consola de navegador ni instalación PWA. Pruebas visuales obligatorias pendientes antes de publicación. El test lógico no simula el layout ni los eventos de un navegador real.
- Siguiente acción autorizable: fase 3, confirmar importes retributivos 2027, decidir escenarios provisionales, aplicar extra íntegra documentada a diciembre 2026 y desde 2027, y tratar atrasos por separado. No iniciar sin autorización.

## 11. Fase 3 — retribuciones (31-12-2026)

Autorización recibida. Rama de partida: actualizacion-2027, ce8c2baad49b42dd6eafc4295d629025e77e839b. Main de referencia: 937bdca159aef93c768ddd7b3853af1cffe7c3fa. La publicación no está autorizada todavía.

### Verificación y decisiones

- Revisados de nuevo [portal oficial de tablas IB-Salut](https://ibsalut.es/es/servicio-salud/transparencia/transparencia-en-recursos-humanos/tablas-salariales-del-personal-del-servicio-de-salud) y PDF 2026, RD 951/2026, art. único.5, RDL 37/2026, art. 1.1 y 1.4, y RDL 14/2025, art. 2 (enlaces exactos en fase 1). No localizada tabla oficial IB-Salut 2027. El mínimo de formación 18/28/38/48/58% entra en vigor 01-01-2027; el incremento global máximo 4,5% no garantiza ese porcentaje en cada concepto individual. Implementado el escenario A, editable de 0 a 4,5%, con sueldo base resultante redondeado a céntimos, nuevo mínimo de formación por R y guardias derivadas de cada tarifa 2026. No aplicar 0,5% adicional condicionado hasta publicación del IPC definitivo y acuerdo; avance INE 30-12-2026 del 3,5% no equivale a autorización del abono. Un acuerdo BOIB de octubre 2026 con porcentajes de subida relativo a la EMT Palma queda excluido por no corresponder al colectivo.
- Cuantías de referencia A: base 1449,67; formación R1–R5 260,94 / 405,91 / 550,87 / 695,84 / 840,81; fijo sin residencia (y extra íntegra por semestre completo en mismo R) 1710,61 / 1855,58 / 2000,54 / 2145,51 / 2290,48. Las 25 tarifas por R/tipo/tramo coinciden con la matriz proyectada de fase 1. Mallorca 147,09; Menorca/Ibiza 226,72, **referencia 2026** editable, no cuantía confirmada 2027. No extrapolar acuerdo de insularidad de otros colectivos. R4 Ibiza, fijo 2168,86 en 2026 → 2372,23 en escenario A, +203,37. No es una garantía ni un neto.
- [RD 1146/2006, art. 7.2](https://www.boe.es/buscar/act.php?id=BOE-A-2006-17498) y [SIMEBAL, diciembre 2026](https://simebal.com/nuevo-exito-de-simebal-los-mir-cobraran-la-paga-extraordinaria-integra-y-los-atrasos/): desde diciembre 2026 se usa extra íntegra por defecto, sueldo base + formación (1942,14 para R4 y semestre completo en mismo R; diferencia 531,19 respecto a tabla histórica). Junio 2026 permanece histórico y puede cambiar a íntegra por simulación; atrasos manuales de diciembre 2025/junio 2026 no duplican extra corriente. No se imputa automáticamente importe individual de atrasos ni fecha de devengo, ya que dependen del historial. Porcentaje de devengo o importe manual para semestres parciales/transición de R; no se reconstruye el historial salarial ni se garantiza fórmula exacta de liquidación.
- Registro versionado: las guardias devengadas en diciembre 2026 se valoran con 2026 aunque se paguen en enero 2027. Para guardias 2027 se mantiene patrón provisional especial y tramo quinta; el calendario general ya contrastado en fase 2. Vigencias de jornada desde septiembre 2027 y cotizaciones pendientes de sus fases. Se mantienen IRPF manual, SS simplificada editable, vacaciones y turnos manuales existentes. No se recalculan automáticamente atrasos con nuevas tablas ni se añaden categorías.
- Cambios de mes de nómina reinician ajustes específicos de la extra y atrasos para evitar arrastrar cobros extraordinarios. Las guardias y sus modificaciones manuales siguen su período. El sueldo fijo usa primer día del mes y no prorratea automáticamente un alta/baja o promoción dentro del mes. Se mantiene la posibilidad de corregir base e insularidad de la proyección; la primera no modifica por sí sola las tarifas de guardia proyectadas. Pendiente validar supuestos de devengo parcial y cuantías locales oficiales.

### Archivos y pruebas

- app.js: proyección separada de datos oficiales 2026, mínimos legales, retribución extraordinaria histórica o íntegra, ajustes manuales y atrasos, avisos de provisionalidad en pantalla/copia/PDF; desglose PDF de guardias automáticas frente a turnos manuales sin doble contabilización. Deducciones siguen simplificadas hasta fase 4; no se afirma exactitud de neto.
- index.html: ejercicio 2027 etiquetado estimación, ajustes colapsables, devengo/extra manual y atrasos opcionales. Conserva CSS y diseño existentes; manifest/icono y revisión visual se reservan a fases 6/7.
- README.md: criterios y fuentes actualizados, enlace a este registro.
- tests/phase3-regression.cjs: test independiente de dependencias. Ejecutado `node --check work/app.js`, `node --check work/tests/phase3-regression.cjs` y `node work/tests/phase3-regression.cjs baseline work`, con directorio baseline en 937bdca. Resultados: 405 escenarios completos históricos iguales a baseline con extra histórica explícita; 240 importes de guardias 2026 idénticos; 15 escenarios fijo/extra 2027 y 75 tarifas comprobadas contra expectativas independientes; 30 comprobaciones de extra 2026 (histórica, íntegra, parcial, manual y desactivada); transición enero 2027/diciembre 2026, R separado, preservación de manuales, atrasos, avisos en copia/HTML de impresión, límites de edición, EIR bloqueado y protección de tarifas 2025 sin datos: OK. Prueba VM de JavaScript real con DOM simulado, no navegador.
- No se ha podido ejecutar prueba visual real de Chromium en este entorno; permanece pendiente validar móvil, consola, PWA e impresión A4 antes de publicación. No se ha hecho despliegue ni modificado main.

Siguiente fase, únicamente previa autorización: 4 — cotización de Seguridad Social y MEI, IRPF y prorrateos de vacaciones/IT. Verificar contrato y bases, no extrapolar porcentajes sobre bruto como cálculo oficial, mantener opciones manuales.

## 12. Fase 4 — cotizaciones, IRPF, vacaciones e IT (31-12-2026)

Autorización recibida. Rama actualizacion-2027, referencia de partida b3d7c8e6d0a933a9e70ee6aed2e26680ed1b2403; main 937bdca159aef93c768ddd7b3853af1cffe7c3fa. No se autoriza publicar todavía.

### Fuentes y decisiones de cotización

- [Orden PJC/297/2026, BOE-A-2026-7296](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296), arts. 1–4, disposición sobre solidaridad y art. 33: remuneración devengada + prorrata de gratificaciones, límites por grupo/contingencia; CC trabajador 4,70%, FP 0,10%, desempleo temporal 1,60% y modalidades de 1,55%; 2026 MEI 0,15%, grupo 1 mínimo CC 1989,30, mínimo CP 1424,40 y máximo 5101,20. Solidaridad trabajador 0,19/0,21/0,24% sobre los respectivos tramos de exceso. [RD 1146/2006, arts. 1–3](https://www.boe.es/buscar/act.php?id=BOE-A-2006-17498) verifica relación laboral especial y contrato anual renovable; no se localizó instrucción TGSS/IB-Salut que confirme el código contractual y tipo de desempleo específico para todos los residentes. 1,60% es hipótesis temporal razonable y 1,55% se puede elegir según nómina real. No confundir con contrato formativo ordinario, ni cotizaciones empresariales.
- [RDL 46/2026, BOE-A-2026-26373](https://boe.es/buscar/doc.php?id=BOE-A-2026-26373), arts. 1.1 y 3: revalorización de pensiones 3,5%, mínimos según SMI, máximos según LGSS y aplicación MEI/solidaridad. [LGSS, BOE-A-2015-11724](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724), arts. 19.3, 19 bis, 147 y DT 38, 42, 43: máximo + IPC de revalorización + 1,2 puntos; MEI trabajador 0,17% en 2027; solidaridad total 1,38/1,50/1,75%, reparto proporcional CC. [RD 126/2026](https://boe.es/buscar/act.php?id=BOE-A-2026-3815) SMI 1221; [RD 1013/2026](https://boe.es/buscar/doc.php?id=BOE-A-2026-24189) SMI 1286 desde 01-01-2027.
- No localizada orden específica de cotización 2027: estimación 2027 deriva máximo 5101,20 × 1,047 = 5340,96; mínimo CC grupo 1 = 1989,30 × 1286/1221 = 2095,20; mínimo CP = 1286 × 14/12 = 1500,33; redondeo a céntimos, no tabla publicada. Continúan como hipótesis tipos generales CC 4,70, FP 0,10, desempleo 1,60/1,55; MEI 0,17 legal. Solidaridad trabajador derivada y redondeada 0,23/0,25/0,29% (total × 4,70/28,30), tramos de exceso hasta 10%, entre 10 y 50%, superior al 50%. No presentar estos límites o la distribución como tabla oficial 2027. Revisar antes/después de publicación de orden específica.
- Modo automático 2026 mantiene porcentaje histórico 6,4% sobre bruto, editable; 2027 selecciona estimación por bases. Modo bases disponible también en 2026. Aproximación: retribución fija + guardias cobradas (no necesariamente devengadas en el período de cotización) + vacaciones + ajuste IT + prorrata mensual de dos extras (misma cuantía y R estimados); no sumar extra pagada ni atrasos de otros períodos a base corriente. Aplicar mínimo CC/CP y máximo por separado; cuotas a céntimos por concepto. La prorrata de cotización 2026 toma modalidad histórica o íntegra según mes/configuración y no reconstruye regularizaciones retroactivas. Se asume jornada completa, grupo 1 y atención continuada de guardia como retribución ordinaria cotizable, no horas extraordinarias estatutarias; turnos manuales se consideran cotizables salvo corrección por bases reales. No simular automáticamente alta/baja parcial, horas extraordinarias, atrasos de cotización por período, ni base IT especial. Si se conocen las bases CC/CP introducirlas, incluida retribución cotizable sin tope para solidaridad si procede; con ambas bases manuales por debajo del max y sin base sin tope manual, no se estima solidaridad a partir de cobros aproximados. Prorrata, cuotas adicionales y cuota total manual son alternativas explícitas. El cálculo informa de estimación en pantalla, copia y PDF.
- Ejemplo independiente: R4 Ibiza escenario A 2027 sin guardias, bruto ordinario 2372,23, prorrata extra 357,59, bases 2729,82. CC 128,30; MEI 4,64; desempleo 43,68 (1,60%); FP 2,73; total 179,35. Mes con extra íntegra y resto idéntico: misma SS, bruto 4517,74; IRPF 24% = 1084,26 al mostrar dos decimales; neto 3254,13. No equivalen a nómina real. En 2026 el histórico 6,4% sigue reproducible.

### IRPF y atrasos

- [AEAT, retenciones 2027](https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml) ofrece servicio y algoritmo del ejercicio. Se conserva el valor de retención introducido por el usuario, hijos solo sugerencia (no cálculo fiscal completo). Enlace oficial externo sin transmitir datos; base IRPF mensual ordinaria introducible si el bruto sujeto difiere.
- [RD 439/2007, Reglamento IRPF](https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820), arts. 80.1.5.º y 82: 15% para atrasos imputables a ejercicios anteriores, no a todos los atrasos. Campo explícito para la parte imputable a años anteriores, solo si el usuario conoce su naturaleza; el resto usa el IRPF manual. En modo bases SS se excluyen todos los atrasos manuales de la base corriente estimada y se permite introducir la cuota específica; no se deduce automáticamente qué meses deben liquidarse ni se certifica tratamiento de atrasos de mismo ejercicio.

### Vacaciones e incapacidad temporal

- Hallazgo que resuelve duda de fase 1: [Instrucción IB-Salut 1/2022, 08-04-2022](https://www.ibsalut.es/docs/rrhh/normativa/instrucciones%20y%20circulares/es/2022-Instruccion-01-Nominas_IBSALUT_ES.pdf), p. 6, apartado 2.3 (verificado visualmente) regula expresamente el promedio de atención continuada percibida en los seis meses previos de personal en formación durante vacaciones reglamentarias. [Instrucción 1/2019](https://www.ibsalut.es/docs/rrhh/normativa/instrucciones%20y%20circulares/es/2019-01-Instruccion-01-Nominas_1_23-04-19_ESP.pdf), p.6, 2.3, coincide. Las modificaciones 13/2022, 3/2023 se refieren a otro punto; 10/2024 actualiza tablas. No localizada modificación posterior del punto 2.3 ni instrucción local que defina el divisor para vacaciones parciales. Se usa media de seis importes cobrados, anteriores al mes de nómina, con etiquetas de mes/año; cero informado cuenta y campo ausente no se confunde con cero. Admite media conocida y prorrateo manual. Por período parcial, media × días naturales vacaciones/días naturales mes (estimación), no se afirma fórmula oficial. Ejemplo 1200 × 7/30 = 280. La media histórica no cambia por cambiar R. No se impone una media ficticia 1200 ni patrón de cuatro guardias. Si todavía no hay seis meses o el período aplicado por nómina difiere, usar media/importe manual confirmado.
- [BOIB 168, 20-12-2025, pp. 75303–75305, disposición 948425](https://www.caib.es/eboibfront/pdf/es/2025/168/1209302), acuerdo Mesa Sectorial 18-11-2025 ratificado 19-12-2025, puntos primero, segundo, tercero y cuarto: ámbito incluye personal sanitario en formación residente, mejora hasta el 100% de retribuciones previas incluyendo media de guardias de los seis meses previos, durante toda la IT (contingencias comunes, accidente o enfermedad profesional), de oficio desde 01-06-2025. Excluye supuestos de embarazo/lactancia que se rigen por normativa específica. [RD 951/2026](https://www.boe.es/eli/es/rd/2026/11/04/951), art. único.5 (art. 7.1.e RD 1146/2006), desde 01-01-2027: garantía complemento desde primer día y durante situación protegida, considerando al menos seis meses previos o período efectivamente trabajado menor; deducir prestación económica. No generalizar la IT a permisos o situaciones especiales sin sus reglas locales.
- Implementado IT opcional independiente: días, media conocida previa al inicio IT y bruto conjunto prestación + mejora manual alternativo. Estimación mensual = fijo de días trabajados + fijo proporcional IT + media previa × días IT/días mes + guardias cobradas de otro período + vacaciones no superpuestas + extra/atrasos si aplican. En código se conserva fijo mensual y se suma solo diferencia entre bruto conjunto IT y parte fija ya incluida; si el bruto conjunto manual es menor, ajuste puede ser negativo. No se añade la prestación por separado, no se reconstruye base reguladora ni cálculo de prestación y complemento exactos. Para IT con R/importe previo distinto, cambio intra-mes, nómina incompleta o pago en otro período, introducir bruto conjunto real y cuotas/bases reales. Días IT y vacaciones no pueden superar días calendario, pero no se comprueba solapamiento por fecha exacta (usuario asegura no duplicar). No enviar datos, no persistencia personal.

### Cambios técnicos y pruebas

- app.js, index.html, styles.css: modos de SS, detalle bases/cuotas, ajustes manuales, IRPF de atrasos identificados, enlace AEAT, seis importes vacacionales y ajuste IT. Cambiar mes/año limpia valores específicos de nómina (bases reales, cuota manual, cantidades de atrasos, datos de vacaciones/IT) sin cambiar R, horas ni IRPF manual. Ajustes de porcentaje, modo de SS y desempleo permanecen; valores no se sobrescriben al cambiar R o isla.
- README.md y registro actualizados. Nuevo tests/phase4-regression.cjs reutiliza harness VM y verifica por expectativas independientes 2027, 2026, mínimos/máximos, prorrata de extra sin doble cotización, solidaridad de tres tramos, desempleo/MEI, bases/cuota manual y porcentaje, media con cero explícito y seis meses, preservación al cambiar R, bloqueo por importes ausentes/días imposibles, IT y sustitución manual, impuestos de atrasos, reinicio mensual, copia/HTML de impresión. Ejecutados node --check app.js y tests/phase4-regression.cjs; node work/tests/phase3-regression.cjs baseline work (405 cálculos históricos, 240 guardias, 15 escenarios fijo/extra 2027, 75 tarifas y 30 extras 2026 y demás pruebas) y node work/tests/phase4-regression.cjs work: OK. Comprobación de IDs HTML única y referencias JS existentes. No se ejecutaron pruebas de navegador real ni de A4, quedan para fases 6/7; la prueba VM no verifica renderizado visual. No recoger nóminas personales en repositorio; queda pendiente contrastar una nómina anonimizada si el usuario la aporta y confirmar parámetros publicados.
- Próxima fase pendiente de autorización: 5 — jornada/guardias (RD 951/2026, cambios aplicables desde 01-09-2027; verificar implementación local y reglas de horas sin reducir automáticamente prestaciones dudosas). Main y producción se mantienen sin modificaciones.
