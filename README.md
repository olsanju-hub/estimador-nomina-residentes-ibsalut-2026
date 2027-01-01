# Estimador nómina residentes IB-Salut

App web estática para estimar la nómina mensual de residentes del IB-Salut. Funciona con HTML, CSS y JavaScript vanilla, sin backend ni paso de compilación.

## Alcance

Solo personal sanitario en formación/residentes del IB-Salut:

- MIR/FIR/BIR/QIR/PIR y otros facultativos en formación que usen la misma tabla.
- EIR no está implementado en esta versión: aunque el PDF 2026 contiene datos específicos, no se utilizan las tarifas facultativas para ese perfil.
- Islas disponibles: Mallorca, Menorca e Ibiza.
- Formentera no se ofrece porque no hay residentes en Formentera.
- No incluye adjuntos, estatutarios fijos, eventuales no residentes ni otras categorías.
- El cálculo no incluye trienios.

## Fuentes oficiales consultadas

- `Tablas retributivas_2026_ESP.pdf`, incluido en la raiz del repositorio.
- Fecha de las tablas usadas: 01-01-2026.
- Tabla IV: complemento de atencion continuada.
- Tabla VI: personal en formacion especializada, interno residente.
- Tabla VIII: indemnizacion por residencia.
- Calendario laboral Illes Balears 2026: https://www.illesbalears.cat/sites/calendarilaboral/es/aao_2026/

Fecha de actualización de las fuentes 2026: 9 de junio de 2026. Revisión de desarrollo 2027: 31 de diciembre de 2026.

La app conserva los datos oficiales del PDF 2026 para sueldo base, complemento de formación, paga extraordinaria histórica, guardias de residentes facultativos e indemnización por residencia. La hora ordinaria para turnos parciales no se calcula con tarifa inventada: queda como campo manual editable.

- [RD 951/2026](https://www.boe.es/eli/es/rd/2026/11/04/951), art. único.5: nuevos mínimos de formación desde 01-01-2027; art. único.4 y disposición final: nueva jornada desde 01-09-2027.
- [RDL 37/2026](https://www.boe.es/eli/es/rdl/2026/11/17/37), art. 1: incremento global máximo, no tarifa individual garantizada.
- [RD 1146/2006, art. 7.2](https://www.boe.es/buscar/act.php?id=BOE-A-2006-17498): paga extraordinaria; [SIMEBAL, 21-12-2026](https://simebal.com/nuevo-exito-de-simebal-los-mir-cobraran-la-paga-extraordinaria-integra-y-los-atrasos/) informa abono íntegro y atrasos.
- [RDL 14/2025](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-24445), adicional condicionado 2026: no aplicado en esta versión.
- [Calendario CAIB 2027](https://www.caib.es/sites/calendarilaboral/es/aao_2027/).
- [Orden PJC/297/2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296), arts. 1–4, 17 y 33; [LGSS](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724), arts. 19, 19 bis, 147 y DT 38, 42, 43; [RDL 46/2026](https://boe.es/buscar/doc.php?id=BOE-A-2026-26373), arts. 1 y 3; [RD 1013/2026](https://boe.es/buscar/doc.php?id=BOE-A-2026-24189), SMI 2027.
- [Instrucción IB-Salut 1/2022](https://www.ibsalut.es/docs/rrhh/normativa/instrucciones%20y%20circulares/es/2022-Instruccion-01-Nominas_IBSALUT_ES.pdf), p. 6, apartado 2.3 (vacaciones de personal en formación).
- [BOIB 168, 20-12-2025, pp. 75303–75305](https://www.caib.es/eboibfront/pdf/es/2025/168/1209302), acuerdo de 18-11-2025 ratificado el 19-12-2025, puntos primero a cuarto (IT).
- [AEAT, retenciones](https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml); [Reglamento IRPF](https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820), art. 80.1.5.º y 82.

Registro de continuidad, fuentes y pruebas: [ESTADO_ACTUALIZACION_2027.md](ESTADO_ACTUALIZACION_2027.md). Actualización 2027 desarrollada en actualizacion-2027; auditoría prepublicación aprobada, publicación desde main.

## Criterio de cálculo

- El usuario selecciona el mes de nómina.
- Por defecto, la nómina incluye las guardias realizadas el mes anterior.
- Ejemplo: nómina de junio 2026 = fijo de junio + guardias de mayo 2026.
- La paga extra depende del mes de nómina: junio y diciembre.
- Paga extra: junio 2026 emplea la Tabla VI histórica por defecto; desde diciembre 2026, sueldo base íntegro + formación. Modalidad histórica/íntegra editable para 2026, porcentaje de devengo y cantidad manual opcionales. El importe manual sustituye al calculado, no se suma. Atrasos brutos separados, solo si se introducen.
- Nómina 2027: **estimación provisional**, no tabla IB-Salut 2027. Formación mínima legal 18/28/38/48/58% desde enero; incremento uniforme simulado de sueldo y guardias de 4,5% editable, insularidad de 2026 como referencia editable. No se incorpora automáticamente el adicional condicionado de 2026. Las guardias usan el año en que se realizaron y permiten indicar un R diferente del de nómina; las guardias de diciembre 2026 cobradas en enero 2027 conservan tarifa 2026. No se automatiza el devengo de extra con R diferentes en el semestre ni sueldo de un mes incompleto; ajustar la extra por porcentaje o importe real.
- Seguridad Social: modo automático conserva el 6,4% histórico editable sobre bruto en 2026 y usa estimación por bases en 2027. Se descuentan contingencias comunes, MEI, desempleo, formación profesional y solidaridad si procede. Las extras cotizan mediante prorrata mensual, no dos veces en junio/diciembre. Guardias cobradas se utilizan como aproximación al devengo; no se incluye automáticamente el atraso en la base del mes. Bases reales, retribución cotizable sin tope, prorrata y cuotas adicionales editables; también porcentaje o cuota total manual. Parámetros 2027 derivados/provisionales, no liquidación TGSS. 
- IRPF libremente editable dentro de la validación previa de 0–60%; sugerencia orientativa por hijos, no cálculo AEAT. Enlace a AEAT; base ordinaria mensual manual opcional. Si el usuario identifica atrasos imputables a ejercicios anteriores, esa parte se retiene al 15% (no se presume que todos los atrasos lo sean).
- Vacaciones: media de atención continuada percibida en seis nóminas anteriores, introducida como media conocida o calculada a partir de seis importes (un cero explícito cuenta). Por días naturales del mes para períodos parciales, criterio estimativo, con importe manual alternativo. No usar de forma automática el número de guardias habituales ni una media ficticia.
- IT: estimación del 100% de retribución fija proporcional + media de guardias anterior al inicio de la baja (seis meses, o período efectivamente trabajado si inferior desde 2027). El importe conjunto de prestación y complemento sustituye la parte fija del período de IT; no es un pago añadido al íntegro. Puede introducirse ese bruto manualmente. No se calculan prestaciones separadas, liquidaciones de IT ni bases especiales; introducir bases/cuota efectivas. No duplicar con vacaciones, extras o guardias cobradas. Ámbito: IT común, accidente o enfermedad profesional; no se automatizan otros permisos protegidos.

- Hasta agosto de 2027 se conservan los horarios de referencia históricos (editables). Desde el **1 de septiembre de 2027**, según fecha de realización, no se presupone la duración local: introducir horas reales o importe total manual. Avisos de 17 h por guardia o suma consecutiva con jornada ordinaria, y 68 h mensuales generales. Las ampliaciones exigen condiciones legales; hasta siete módulos equivalentes (119 h) no significa autorización automática. Los avisos no recortan los importes. No es registro de jornada ni comprueba descansos, jornada semanal/trimestral o autorizaciones.
- Las guardias 5.ª y siguientes aplican el tramo oficial de personal facultativo en formación si el día no es especial (proyección en 2027). Tras septiembre se mantiene **provisionalmente** el orden de guardias elegibles por fecha, no por módulos de 17 h: no se ha localizado una instrucción retributiva local que defina el nuevo cómputo. Las horas se cuentan por separado; turno corto puede ser guardia. Precio/importe manual prevalece.
- En días especiales se prioriza la tarifa especial de la Tabla IV sobre tarifa normal y sobre tarifa de 5.ª guardia y siguientes; la tabla no indica una combinacion separada.
- El resumen final puede imprimirse o guardarse como PDF con `Imprimir / PDF`; es orientativo y no oficial.
- Incluye icono local, favicon y manifest PWA sin logos oficiales. Conserva la identidad de instalación y la URL original.
- Interfaz: selector 2026/2027 siempre visible, azul petróleo para 2026 y rojo empolvado para 2027. Tres pantallas en móvil (Datos, Guardias y Resultado), con navegación fija y desplazamiento interior cuando sea necesario; dos o tres columnas en pantallas anchas. Ajustes avanzados y edición de guardias desplegables, con importes y avisos actualizados.
- El documento de impresión A4 tiene estructura de resumen estimativo tipo nómina española: datos, devengos, deducciones y líquido estimado. Utiliza el icono propio y el color del ejercicio. El total se obtiene del mismo resultado que la pantalla, con criterios de estimación y aviso no oficial. No contiene identificadores oficiales ni logos institucionales.
- No se guardan historiales retributivos personales; la media de seis meses se calcula con los importes que introduce el usuario y puede sustituirse por el importe manual.

## Datos

Los datos editables están al inicio de `app.js`:

- `payrollRevisions` (vigencia y estado)
- `projection2027` (hipótesis y mínimos legales)
- `salaryTables`
- `islandAllowance`
- `guardRates`
- `extraPayRules`
- `specialDays`
- `irpfSuggestions`
- `socialSecurityDefaults`
- `socialSecurityRules` (tipos del trabajador, topes, mínimo y solidaridad por ejercicio)
- `guardWorkingTimeRules` (fecha de vigencia y referencias de jornada)

La logística de guardias se configura en `defaultHoursForGuard`: hospital, centro de salud y modo manual hasta agosto de 2027; desde septiembre, horas sin preasignación por falta de horario local confirmado. El 31 de diciembre se fuerza a revisión por posible variabilidad de horas/tarifa, con opción de indicar horas reales y tipo de día.

## Comprobaciones de desarrollo

Ejecutar `node --check app.js` y las pruebas `tests/phase3-regression.cjs`, `tests/phase4-regression.cjs`, `tests/phase5-regression.cjs` y `tests/phase6-regression.cjs` (Node y DOM simulado). La fase 3 requiere directorio de main en el SHA inicial y directorio candidato. Fase 6 incluye `tests/phase6-browser.cjs <URL-de-prueba> <directorio-de-evidencias>` para Chromium/Playwright, dependencias **solo de pruebas**, no de la app. Validación prepublicación superada en [GitHub Actions](https://github.com/olsanju-hub/estimador-nomina-residentes-ibsalut-2026/actions/runs/53060656320): cuatro tamaños de pantalla, navegación, cálculo y consola, dos PDF de una página A4 y recursos PWA. Instalación física en iOS/Android no comprobada. Ver registro.

## Publicación en GitHub Pages

La app funciona abriendo `index.html` o publicando desde GitHub Pages.

Pasos manuales si no queda activado automáticamente:

1. Ir a `Settings` del repositorio.
2. Abrir `Pages`.
3. En `Build and deployment`, elegir `Deploy from a branch`.
4. Seleccionar rama `main` y carpeta `/root`.
5. Guardar.

## Aviso

Estimador orientativo, no vinculante. No sustituye la nómina oficial ni la información de la unidad de nóminas.
