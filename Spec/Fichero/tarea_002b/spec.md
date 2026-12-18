# Spec — Sprint 2b: Categorías propias, cuentas y transferencias (HU-03, HU-04 categorías)

Estado: **aprobado** el 2026-12-17, con las decisiones D1 a D11 tal como se recomendaron y tres precisiones que ya están incorporadas en el texto: (1) una cuenta usada en una transferencia cuenta como "con movimientos"; (2) los ids nuevos son estables y no se derivan del nombre; (3) en el respaldo versión 2, cada movimiento apunta a una cuenta y una categoría que existen en el mismo archivo, y hay al menos una cuenta y una categoría de cada tipo.

## Objetivo
Que el usuario sepa cuánto hay en cada cuenta y clasifique a su manera: crear cuentas con saldo inicial, mover plata entre ellas sin que cuente como ingreso o gasto, y crear, editar y borrar categorías. Todo sin perder ningún movimiento de los sprints anteriores.

## Alcance
**Entra:**
- Cuentas: crear, renombrar, cambiar el saldo inicial y borrar (con reglas). Saldo de cada cuenta, **calculado**.
- Transferencias entre cuentas como tercer tipo de movimiento.
- Categorías: crear, renombrar y borrar (solo sin movimientos).
- **Una sola migración** de la base de la versión 1 a la 2, sin perder datos.
- Respaldo **versión 2** (con cuentas y categorías) que se exporta; los respaldos **versión 1** de 2a se siguen importando.
- Pestaña nueva para gestionar cuentas y categorías (ver D6).

**No entra:**
- Resumen mensual, cambio de mes, búsqueda y filtros por categoría o cuenta (sprint 2c).
- Exportar CSV, PWA y modo sin internet (sprint 3). Presupuestos y recurrentes (sprint 4).
- Mover los movimientos de una categoría o cuenta a otra al borrarla; combinar un respaldo con los datos actuales; respaldo automático.
- Deudas, tarjetas de crédito, metas de ahorro, monedas distintas del peso.

## Modelo de datos (base versión 2)
Tres almacenes: `movimientos` (ya existe), `cuentas` y `categorias` (nuevos). Los saldos **no se guardan**.

| Almacén | Campos |
|---|---|
| `cuentas` | `id`, `nombre`, `saldoInicial` |
| `categorias` | `id`, `nombre`, `tipo` (`ingreso` o `gasto`) |
| `movimientos` | los de 2a, más el tipo `transferencia` |

- **Ids de cuentas y categorías:** texto de 1 a 40 caracteres con letras sin tilde (mayúsculas o minúsculas, porque `Efectivo` lleva mayúscula), números y guion. Los genera la app (nunca los escribe el usuario), son **opacos: no se derivan del nombre** (no son el nombre pasado a minúsculas) y **no cambian nunca**, ni al renombrar; así renombrar una cuenta o categoría no rompe ningún movimiento. Las 12 categorías predeterminadas y `Efectivo` conservan los ids que ya tienen.
- La cuenta ya existente se llama **`Efectivo`** y su id es `Efectivo`, igual que el valor que hoy llevan todos los movimientos en `cuentaId`. Por eso la migración **no necesita tocar ningún movimiento**.
- Las 12 categorías de 2a pasan a la tabla `categorias` **con los mismos ids** (`comida`, `mercado`, `transporte`, `vivienda`, `servicios`, `salud`, `educacion`, `ocio`, `ropa`, `otros-gastos`, `salario`, `otros-ingresos`) y los mismos nombres y tipos.

**Un movimiento, según su tipo:**

| Campo | `ingreso` / `gasto` | `transferencia` |
|---|---|---|
| `id` | entero, lo asigna la base | igual |
| `monto` | entero > 0, hasta 100.000.000.000 | igual |
| `fecha` | `AAAA-MM-DD` real, año 1900 a 2100 | igual |
| `categoriaId` | categoría existente **del mismo tipo** | `null` |
| `cuentaId` | cuenta existente | cuenta de **origen**, existente |
| `cuentaDestinoId` | `null` | cuenta de **destino**, existente y **distinta** del origen |
| `nota` | texto de hasta 200 caracteres | igual |

## Saldos
Saldo de una cuenta = `saldoInicial` + ingresos − gastos + transferencias que **entran** − transferencias que **salen**, contando solo los movimientos de esa cuenta.

Ejemplo: Efectivo con saldo inicial 100.000; un gasto de 30.000 en Efectivo; una transferencia de 20.000 de Efectivo a Banco → Efectivo 50.000 y Banco 20.000 (más su saldo inicial).

- Una transferencia **no cambia el total** entre todas las cuentas (lo que sale de una entra en otra) y **no cuenta como ingreso ni como gasto**.
- Un saldo puede quedar negativo (no se bloquea ningún movimiento); se muestra con signo "−".
- El cálculo vive en `src/logica/` y no usa la base.

## Comportamiento

### Migración (al abrir la app tras publicar 2b)
1. Si la base está en la versión 1, se sube a la 2 **una sola vez**: se crea la cuenta `Efectivo` (saldo inicial 0) y las 12 categorías con sus ids. Una base nueva (sin datos) se crea directamente en la versión 2 con esos mismos datos.
2. **Ningún movimiento se borra ni se modifica:** mismos ids, mismos campos, misma cantidad. Todos quedan en `Efectivo` porque ya lo estaban.
3. La migración es todo o nada: si falla, la base queda como estaba (versión 1, intacta) y la app muestra un mensaje claro.
4. Abrir la app otra vez no repite ni duplica nada.
5. Los ids que se asignen a movimientos nuevos siguen siendo mayores que todos los usados antes.

### Cuentas
1. Crear: nombre y saldo inicial (D1). El nombre tiene de 1 a 30 caracteres (sin contar espacios de los extremos) y no se repite con otra cuenta, sin importar mayúsculas ni tildes. Máximo 20 cuentas (D10).
2. Renombrar y cambiar el saldo inicial: siempre se puede; los movimientos no se tocan (apuntan al id).
3. Borrar: pide confirmación y **solo si la cuenta no tiene movimientos**. Una cuenta usada en una transferencia, **como origen o como destino**, cuenta como "con movimientos" y no se puede borrar. Si los tiene, no se borra y el mensaje dice cuántos, por ejemplo: *"No se puede borrar «Banco»: tiene 7 movimientos. Una cuenta solo se borra cuando no tiene movimientos."* Siempre debe quedar **al menos una cuenta**.
4. La pestaña muestra cada cuenta con su saldo y el total (D11).

### Categorías
1. Crear: nombre de 1 a 30 caracteres y tipo (gasto o ingreso). El nombre no se repite **dentro del mismo tipo**, sin importar mayúsculas ni tildes. Máximo 40 por tipo (D10).
2. Renombrar: siempre se puede. **El tipo no se cambia** (D7); para eso se crea otra.
3. Borrar: pide confirmación y **solo si no tiene movimientos**. Si los tiene, no se borra y el mensaje dice cuántos, por ejemplo: *"No se puede borrar «Comida»: tiene 12 movimientos. Una categoría solo se borra cuando no tiene movimientos."* Siempre debe quedar **al menos una categoría de cada tipo**.
4. Las 12 predeterminadas se tratan igual que las propias (se renombran y se borran con las mismas reglas) y conservan sus ids.
5. La comprobación "no tiene movimientos" y el borrado ocurren **en una sola operación todo o nada**, para que no se cuele un movimiento entre las dos.

### Formulario y lista (D4, D5)
1. El formulario ofrece tres tipos: **Gasto**, **Ingreso** y **Transferencia**.
2. Gasto e ingreso piden **Cuenta** además de lo de 2a. Transferencia pide **Cuenta de origen** y **Cuenta de destino**, no pide categoría y sí monto, fecha y nota.
3. Origen y destino iguales: se rechaza con el mensaje *"Elige dos cuentas distintas."* (también al importar). Con una sola cuenta, el tipo Transferencia se puede elegir pero avisa que hacen falta dos cuentas.
4. La lista muestra la cuenta de cada movimiento. Una transferencia se ve como *«Efectivo → Banco»*, con la palabra "transferencia" y sin signo + ni −, en un estilo neutro (no verde ni rojo).
5. Editar una transferencia abre el formulario en modo Transferencia. Se puede cambiar el tipo de un movimiento al editarlo; los campos que ya no aplican se descartan.
6. Todos los nombres de cuentas y categorías se pintan con `textContent`. Un nombre con HTML se ve como texto.

### Exportar e importar (versión 2)
1. **Exportar** genera `respaldo-AAAA-MM-DD.json` con `version` **2**, y además de lo de 2a incluye las listas `cuentas` y `categorias`. El aviso de "no cifrado" sigue junto al botón.
2. **Importar versión 2:** se valida todo el archivo (ver reglas) antes de tocar la base; reemplaza **movimientos, cuentas y categorías** todo o nada.
3. **Importar versión 1** (creado en 2a): se valida con las reglas de 2a y luego se migra en memoria: todos los movimientos quedan en `Efectivo`, la lista de cuentas pasa a ser solo `Efectivo` con saldo inicial 0 y las categorías pasan a ser las 12 predeterminadas. Mismos ids de movimientos.
4. La confirmación muestra los dos números (movimientos actuales y del archivo) y avisa que se reemplazan **movimientos, cuentas y categorías**. Si el archivo es versión 1, agrega que las cuentas y categorías propias actuales se reemplazarán por Efectivo y las predeterminadas (D9).
5. Una `version` mayor que 2 se rechaza como "versión más nueva de la app". Cancelar no cambia nada; si había una edición abierta, se descarta al importar; se puede elegir el mismo archivo dos veces.

## Reglas de validación del respaldo versión 2
Se rechaza **completo** si falla cualquiera. El archivo pesa hasta 10 MB y es JSON con raíz objeto y **exactamente** los campos `app` (`gastos-casa`), `version` (`2`), `exportado` (fecha real), `cuentas`, `categorias` y `movimientos`.
- **Cuentas:** lista de 1 a 20; cada una con exactamente `id`, `nombre` y `saldoInicial`; ids con el formato de arriba y sin repetirse; nombres válidos y sin repetirse; `saldoInicial` **número** entero ≥ 0 y hasta 100.000.000.000.
- **Categorías:** cada una con exactamente `id`, `nombre` y `tipo`; ids sin repetirse; nombres válidos y sin repetirse dentro del tipo; al menos una de cada tipo; hasta 40 por tipo.
- **Movimientos:** las reglas de la tabla por tipo, con ids de movimiento enteros entre 1 y 1.000.000.000 sin repetirse. **Cada movimiento debe apuntar a una cuenta (y, si es transferencia, a dos) y a una categoría (si no es transferencia) que existan en el mismo archivo**; la categoría debe ser del mismo tipo que el movimiento. Si no, se rechaza todo el archivo.
- **Mínimos:** al menos **una cuenta** y al menos **una categoría de cada tipo** (gasto e ingreso); si falta alguna, se rechaza todo el archivo.
- Los mensajes dicen qué falló y dónde (por ejemplo, *"Movimiento 3: la cuenta de destino no existe en el archivo."*). Nada del archivo se interpreta como HTML ni como código.

## Criterios de aceptación
**Migración**
- **CA-01** Una base de la versión 1 con datos pasa a la versión 2 sin perder ni cambiar ningún movimiento (mismos ids, campos y cantidad) y todos quedan en `Efectivo`.
- **CA-02** Tras migrar existen la cuenta `Efectivo` y las 12 categorías con sus ids originales; abrir otra vez no duplica nada.
- **CA-03** Si la migración falla, los datos de la versión 1 quedan intactos y se avisa con un mensaje.
- **CA-04** Después de migrar, crear un movimiento le da un id mayor que todos los anteriores.

**Cuentas y saldos**
- **CA-05** Se crea una cuenta con nombre válido y saldo inicial; los nombres repetidos, vacíos o demasiado largos se rechazan con mensaje.
- **CA-06** El saldo de cada cuenta cuadra con la fórmula, incluidos ingresos, gastos y transferencias, y se calcula (no se guarda).
- **CA-07** Una transferencia resta del origen y suma al destino, no cuenta como ingreso ni gasto y no cambia el total.
- **CA-08** Una transferencia con la misma cuenta de origen y destino, sin monto válido o con una cuenta inexistente se rechaza.
- **CA-09** Renombrar una cuenta o cambiar su saldo inicial no modifica ningún movimiento.
- **CA-10** Una cuenta con movimientos (incluso solo como origen o destino de una transferencia) no se borra y el mensaje dice cuántos; una sin movimientos se borra tras confirmar; nunca queda la app sin cuentas.

**Categorías**
- **CA-11** Se crea una categoría con nombre válido y tipo; los repetidos en el mismo tipo, vacíos o largos se rechazan.
- **CA-12** Renombrar una categoría cambia cómo se ve en los movimientos existentes y no cambia ningún movimiento guardado.
- **CA-13** Una categoría con movimientos no se borra y el mensaje dice cuántos; una sin movimientos se borra tras confirmar; nunca queda un tipo sin categorías.
- **CA-14** Las categorías predeterminadas conservan sus ids y siguen las mismas reglas que las propias.

**Formulario y lista**
- **CA-15** El formulario permite gasto, ingreso y transferencia; la transferencia no pide categoría y pide origen y destino.
- **CA-16** La lista muestra la cuenta de cada movimiento y las transferencias como «origen → destino», sin signo y en estilo neutro.
- **CA-17** Crear, editar y borrar movimientos de los tres tipos funciona; editar una transferencia abre el modo Transferencia.
- **CA-18** Un nombre de cuenta o categoría con HTML se ve como texto, en la lista, el formulario y la gestión.

**Respaldo**
- **CA-19** Exportar genera versión 2 con `cuentas`, `categorias` y `movimientos`; exportar, cambiar datos e importar ese archivo deja todo igual.
- **CA-20** Un respaldo de versión 1 creado en 2a se importa: todos los movimientos quedan en `Efectivo` con sus ids, y cuentas y categorías pasan a las predeterminadas; la confirmación lo avisa.
- **CA-21** Un archivo de versión 2 con cualquier dato inválido (cuenta o categoría inexistente en el mismo archivo, sin ninguna cuenta o sin una categoría de algún tipo, id repetido, saldo negativo o con texto, transferencia entre la misma cuenta, tipo de categoría equivocado) se rechaza completo sin cambiar nada; una versión mayor que 2 se rechaza como más nueva.
- **CA-22** Si la escritura del reemplazo falla a medias, se conservan los movimientos, cuentas y categorías anteriores.

**Transversales**
- **CA-23** Todo funciona en Safari del iPhone y en computadora con el sitio publicado, incluidos los archivos inválidos de importación, Cancelar y el aviso de "sin cifrar" (cierra la deuda menor de 2a).
- **CA-24** `netlify.toml` y la CSP no cambian; sin errores nuevos en consola.
- **CA-25** Botones y campos nuevos usables con el pulgar; letra de 16 px o más y `inputmode="numeric"` en montos y saldos.
- **CA-26** `npm test`, `npm run build` y `npm audit` pasan; sin librerías nuevas.

## Pruebas automáticas obligatorias
- **Migración (CA-01 a CA-04)**, con `fake-indexeddb`: **se arma una base de la versión 1 con el esquema original y datos reales de prueba** (ids con saltos, las 12 categorías, montos pequeños y enormes, notas con tildes, `ñ` y HTML, fechas de varios años, sin movimientos en algunas categorías) y se abre con el código nuevo. Se comprueba que: cada movimiento es **idéntico** al de antes (comparación campo por campo, mismos ids y misma cantidad); todos tienen `cuentaId` `Efectivo`; existen `Efectivo` y las 12 categorías con sus ids; la base quedó en versión 2; abrir de nuevo no duplica; un movimiento nuevo recibe un id mayor que el máximo. Más: base v1 **vacía**; base **nueva** sin pasado; **migración que falla a la mitad** (se fuerza el error) deja la v1 intacta.
- **Saldos:** casos con solo saldo inicial, ingresos, gastos, transferencias de ida y vuelta, saldo negativo, montos muy grandes, y la propiedad "el total no cambia con una transferencia".
- **Validación de cuentas, categorías y movimientos:** vacío, solo espacios, 31 caracteres, repetido con otra mayúscula o sin tilde, id con formato malo, saldo inicial negativo, decimal o texto, transferencia con la misma cuenta, con categoría, o con destino inexistente, gasto con categoría de ingreso.
- **Ids:** los ids nuevos no dependen del nombre (dos nombres iguales en distintos momentos o un renombrado no los cambian), no chocan con los existentes y cumplen el formato; renombrar deja intactos los movimientos.
- **Borrado:** categoría y cuenta con y sin movimientos (la cuenta usada solo como origen o solo como destino de una transferencia tampoco se borra); la última de su tipo; el borrado y la comprobación en una sola transacción, y un fallo que no cambia nada.
- **Respaldo v2:** ida y vuelta; todos los inválidos de la sección de validación, más archivo cortado, `version` `3`, `"2"` o ausente, raíz que no es objeto y un archivo con movimientos buenos y uno malo.
- **Importar v1 (CA-20):** un archivo creado con el formato de 2a deja todos los movimientos con sus ids en `Efectivo`; la versión 1 con campos de más o de menos sigue rechazándose.

## Decisiones para aprobar
Cada una lleva mi recomendación. Responde "ok a todas" o cambia las que quieras.

- **D1. Saldo inicial.** *Recomiendo:* entero **≥ 0**, opcional (si se deja vacío vale 0), editable después. `Efectivo` migra con 0. Los saldos pueden quedar negativos por gastos; eso se muestra, no se bloquea. *Alternativa:* permitir saldo inicial negativo (útil para una cuenta en sobregiro, pero se acerca a "deudas", que está fuera de alcance).
- **D2. Renombrar y borrar cuentas.** *Recomiendo:* renombrar siempre; borrar solo sin movimientos; siempre al menos una; `Efectivo` es una cuenta como las demás (se puede renombrar, y se borra si hay otra y no tiene movimientos). *Alternativa:* nunca borrar cuentas, solo renombrarlas.
- **D3. Origen igual a destino.** *Recomiendo:* se rechaza con "Elige dos cuentas distintas." en el formulario y al importar. Con una sola cuenta, Transferencia se puede elegir pero avisa que hacen falta dos. *Alternativa:* ocultar Transferencia hasta tener dos cuentas.
- **D4. Formulario.** *Recomiendo:* tres botones de tipo (Gasto, Ingreso, Transferencia); gasto e ingreso con un selector **Cuenta**, que por defecto es la del último movimiento guardado mientras la app siga abierta (si no, la primera); transferencia con **Origen** y **Destino**. No se guarda nada nuevo en el dispositivo para recordar la cuenta.
- **D5. Lista.** *Recomiendo:* cada fila muestra categoría y cuenta ("Comida · Efectivo"); la transferencia se muestra como «Efectivo → Banco», con la palabra "transferencia", sin signo y en gris, para que no se confunda con un ingreso o gasto.
- **D6. Dónde van cuentas y categorías.** *Recomiendo:* **una pestaña nueva "Cuentas"** (tercera, después de Movimientos) con dos secciones: arriba las cuentas con sus saldos y el total, y debajo las categorías. Así se ve el saldo sin buscarlo, y con la pestaña Resumen de 2c quedan cuatro pestañas, que caben en el iPhone. *Alternativas:* dos pestañas separadas (Cuentas y Categorías; con 2c serían cinco, apretado en el iPhone) o una pestaña "Ajustes" (esconde los saldos, que es lo que más se mira).
- **D7. Reglas de categorías.** *Recomiendo:* el tipo no se cambia nunca (si hay movimientos, cambiarlo los dejaría con una categoría del tipo equivocado); las predeterminadas se pueden renombrar y borrar (si no tienen movimientos) con sus ids intactos; siempre queda al menos una de cada tipo; nombres únicos por tipo ignorando mayúsculas y tildes.
- **D8. Orden.** *Recomiendo:* cuentas y categorías en **orden de creación** (las predeterminadas primero, en su orden de 2a); sin reordenar a mano.
- **D9. Importar versión 1.** *Recomiendo:* reemplaza **todo**, también cuentas y categorías propias, que vuelven a Efectivo y las predeterminadas, y la confirmación lo dice. *Alternativa:* conservar las cuentas y categorías actuales y reemplazar solo movimientos (más complejo: habría que comprobar que la cuenta y las categorías de cada movimiento existen).
- **D10. Límites.** *Recomiendo:* nombres de 1 a 30 caracteres, hasta 20 cuentas y 40 categorías por tipo. Sirven para validar el respaldo y evitar archivos absurdos.
- **D11. Total.** *Recomiendo:* mostrar en la pestaña Cuentas el **total** de todas las cuentas (suma de saldos). Es solo un cálculo más; no es un resumen mensual (eso es 2c).

## Deuda menor de 2a y su lugar en 2b
El roadmap anota que en el iPhone no se probaron los archivos inválidos (M1 a M6), Cancelar, la nota con HTML, la edición abierta ni el aviso de "sin cifrar". No es trabajo de construcción: **entra como prueba manual de 2b** (CA-23), porque 2b vuelve a tocar la importación y la exportación y esas mismas pruebas hay que repetirlas con el formato nuevo. No agrega tareas de código.

## Riesgos y notas
- **Migración sin vuelta atrás:** una vez en la versión 2, esa base no vuelve a la 1. Antes de publicar 2b, el usuario **exporta un respaldo de sus datos reales** (el de 2a, versión 1, se podrá importar).
- Dos pestañas del navegador abiertas con versiones distintas: la que tenga la versión vieja suelta la base para dejar migrar (ya pasa así desde 2a); se pide recargar.
- Nombres de cuentas y categorías son texto libre: en el sprint 3 el CSV debe neutralizar los que empiecen por `=`, `+`, `-` o `@`.
- Para 2c: las transferencias no deben entrar en los totales de ingresos y gastos, y el filtro por cuenta deberá incluirlas por origen y por destino.
- No cambian `netlify.toml`, la CSP ni `package.json`.
