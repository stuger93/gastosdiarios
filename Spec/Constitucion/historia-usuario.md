# Historia de usuario — App de finanzas personales

## Historia principal
**Como** persona que maneja su plata desde el celular,
**quiero** registrar mis ingresos y gastos en pocos segundos y ver el resumen del mes,
**para** saber en qué se me va el dinero y decidir a tiempo dónde recortar.

## Reglas generales
- Un solo usuario, sin inicio de sesión. Los datos quedan en el dispositivo.
- Moneda: pesos colombianos (COP), sin decimales.
- Se usa en Safari (iPhone) y funciona en celular primero.

## Sprint 1 — Registrar movimientos
**HU-01.** Como usuario, quiero registrar un ingreso o gasto, para llevar mi historial.
- [ ] Pide tipo, monto, fecha (hoy por defecto) y categoría; la nota es opcional.
- [ ] No guarda montos vacíos, en cero, negativos o con decimales.
- [ ] El movimiento sigue ahí al cerrar y volver a abrir la app.

**HU-02.** Como usuario, quiero ver, editar y borrar movimientos, para corregir errores.
- [ ] La lista muestra primero lo más reciente.
- [ ] Antes de borrar pide confirmación.
- [ ] La app está publicada en Netlify y abre en el iPhone.

## Sprint 2a — Pestañas y respaldo
**HU-05.** Como usuario, quiero exportar e importar un respaldo, para no perder mis datos.
- [ ] Exporta un archivo JSON con todos los datos, llamado `respaldo-AAAA-MM-DD.json`.
- [ ] Antes de reemplazar datos al importar, pide confirmación.
- [ ] Un archivo inválido no daña lo que ya existe.
- [ ] La app se navega con las pestañas Registrar y Movimientos.

## Sprint 2b — Categorías propias, cuentas y transferencias
**HU-03.** Como usuario, quiero manejar cuentas y transferir entre ellas, para saber cuánto hay en cada una.
- [ ] Puedo crear cuentas con saldo inicial.
- [ ] Una transferencia resta en una cuenta y suma en otra, sin contar como ingreso ni gasto.
- [ ] Los movimientos del sprint 1 quedan en la cuenta "Efectivo".

**HU-04 (categorías).** Como usuario, quiero manejar mis categorías, para clasificar a mi manera.
- [ ] Puedo crear, editar y borrar categorías.
- [ ] Solo puedo borrar una categoría sin movimientos; si tiene, veo un mensaje claro.

## Sprint 2c — Resumen y filtros
**HU-04 (resumen).** Como usuario, quiero ver el resumen del mes y filtrar, para entender mis gastos.
- [ ] Muestra ingresos, gastos, balance y total por categoría.
- [ ] Puedo cambiar de mes, buscar por nota y filtrar por categoría o cuenta.

## Sprint 3 — App instalable en iPhone
**HU-06.** Como usuario, quiero instalar la app en la pantalla de inicio y usarla sin internet.
- [ ] Tiene ícono y abre a pantalla completa.
- [ ] Después de la primera carga funciona en modo avión.
- [ ] No hay zoom al escribir y nada queda tapado por el notch o la barra inferior.

**HU-07.** Como usuario, quiero exportar a CSV, para revisar mis cuentas en Excel.
- [ ] El archivo abre con columnas separadas y tildes correctas.

## Sprint 4 — Presupuestos y recurrentes
**HU-08.** Como usuario, quiero un presupuesto mensual por categoría, para no pasarme.
- [ ] Muestra gastado, disponible y porcentaje.
- [ ] Avisa al llegar al 80 % y al superar el 100 %.

**HU-09.** Como usuario, quiero definir gastos recurrentes, para no registrarlos desde cero.
- [ ] Cada mes aparecen como pendientes y los confirmo con un toque.
- [ ] Un recurrente no se registra dos veces en el mismo mes.

## Fuera de alcance
Deudas, metas de ahorro, gráficas avanzadas, voz, fotos de recibos, extractos bancarios, sincronización e inicio de sesión.