// Explica cada palabra y símbolo de un ejemplo según el lugar donde aparece.
window.Explicar = (function () {
  const P = {
    import: 'Trae herramientas de otro archivo o paquete para usarlas aquí. Va arriba del archivo.',
    from: 'Indica de dónde salen las herramientas que pediste con `import`.',
    export: 'Deja disponible esto para que otro archivo pueda importarlo.', default: 'Marca la pieza principal del archivo. Al importarla no se usan llaves.',
    const: 'Crea un nombre para un valor. No se puede volver a asignar.', let: 'Crea un nombre cuyo valor sí puede cambiar después.',
    async: 'Marca la función como asíncrona: dentro de ella se puede usar `await`.', await: 'Espera a que termine la operación de la derecha antes de seguir con la línea siguiente.',
    function: 'Crea una función con nombre.', return: 'Entrega un resultado y termina la función.', if: 'Ejecuta el bloque solo si la condición es verdadera.', else: 'El camino que se toma si la condición del `if` no se cumple.',
    for: 'Repite el bloque: una vuelta por cada elemento.', of: 'Separa el nombre que toma cada elemento de la lista que se recorre.', new: 'Crea un objeto nuevo a partir de una clase.', class: 'Define un molde para crear objetos con los mismos datos y acciones.',
    constructor: 'Función que corre sola al crear el objeto con `new`. Prepara sus datos.', this: 'El objeto actual: «yo mismo».', true: 'Valor verdadero.', false: 'Valor falso.', null: 'Ausencia de valor puesta a propósito.', undefined: 'Valor que nunca se definió.',
    test: 'Función de Playwright que declara una prueba. Recibe un título y una función con los pasos.', expect: 'Inicia una verificación. Recibe lo que quieres comprobar y le sigue el tipo de comprobación.',
    page: 'La pestaña del navegador que Playwright abre para esta prueba. Llega nueva y limpia cada vez.', request: 'El cliente de API de Playwright: hace peticiones HTTP sin abrir pantalla, como lo haces en Postman.',
    describe: 'Agrupa pruebas relacionadas bajo un mismo título.', beforeEach: 'Corre su función antes de cada prueba.', afterEach: 'Corre su función después de cada prueba.', step: 'Le pone nombre a un grupo de pasos para leerlo en el reporte.', fixme: 'Marca la prueba como pendiente: no se ejecuta.', use: 'Cambia la configuración para las pruebas de este archivo o grupo.', extend: 'Crea una versión de `test` con herramientas propias.',
    goto: 'Abre una dirección en la página y espera a que cargue.', getByRole: 'Busca por el papel del elemento (botón, enlace, título…) y su nombre visible.', getByLabel: 'Busca un campo por el texto de su etiqueta.', getByPlaceholder: 'Busca un campo por el texto de ejemplo que muestra vacío.', getByText: 'Busca un elemento por el texto que muestra.', getByAltText: 'Busca una imagen por su texto alternativo.', getByTitle: 'Busca por el atributo `title`.', getByTestId: 'Busca por el atributo `data-testid`.', locator: 'Busca con un selector CSS.',
    filter: 'Se queda solo con los elementos que cumplen la condición.', nth: 'Toma el elemento en esa posición. Cuenta desde 0.', first: 'Toma el primero.', last: 'Toma el último.', hasText: 'Condición del filtro: que contenga este texto.', has: 'Condición del filtro: que contenga este otro elemento.',
    click: 'Hace clic. Antes espera a que el elemento se vea y esté habilitado.', fill: 'Borra el campo y escribe el texto.', check: 'Marca la casilla.', uncheck: 'Desmarca la casilla.', selectOption: 'Elige una opción de una lista desplegable.', press: 'Presiona una tecla.',
    toBe: 'Comprueba que el valor sea exactamente ese.', toBeOK: 'Comprueba que la respuesta tenga un código entre 200 y 299.', toEqual: 'Comprueba que dos objetos o listas tengan el mismo contenido.', toMatchObject: 'Comprueba que el objeto tenga al menos estos campos con estos valores.', toHaveTitle: 'Comprueba el título de la pestaña. Reintenta hasta que coincida o se acabe el tiempo.', toHaveURL: 'Comprueba la dirección actual. Reintenta.', toBeVisible: 'Comprueba que el elemento se vea. Reintenta hasta 5 segundos.', toBeHidden: 'Comprueba que el elemento no se vea o no exista.', toHaveText: 'Comprueba el texto completo del elemento. Reintenta.', toContainText: 'Comprueba que el texto incluya este fragmento. Reintenta.', toHaveValue: 'Comprueba lo que hay escrito en un campo.', toBeEnabled: 'Comprueba que esté habilitado.', toBeDisabled: 'Comprueba que esté deshabilitado.', toHaveCount: 'Comprueba cuántos elementos encontró el localizador.', toHaveLength: 'Comprueba cuántos elementos tiene la lista.', toContain: 'Comprueba que la lista o el texto incluya este valor.', toBeGreaterThan: 'Comprueba que sea mayor.', toBeLessThanOrEqual: 'Comprueba que sea menor o igual.', toBeNull: 'Comprueba que sea exactamente `null`.', toBeUndefined: 'Comprueba que sea `undefined`.', toBeTruthy: 'Comprueba que «cuente como verdadero». Es una verificación floja: casi todo la pasa.', toBeDefined: 'Comprueba que no sea `undefined`.', toBeChecked: 'Comprueba que la casilla esté marcada.', not: 'Invierte la verificación que sigue.', toMatch: 'Comprueba un texto contra un patrón.',
    status: 'Entrega el código de respuesta: 200, 404, 422…', json: 'Lee el cuerpo de la respuesta como JSON. Necesita `await`.', get: 'Hace una petición GET.', post: 'Hace una petición POST.', headers: 'Los encabezados de la petición.', data: 'El cuerpo de la petición. Playwright lo convierte a JSON.', params: 'Los parámetros de la dirección, lo que va después de `?`.', name: 'El nombre visible del elemento: lo que leería una persona.', exact: 'Con `true`, exige el texto completo y con las mismas mayúsculas.', tag: 'Etiqueta para poder filtrar esta prueba al ejecutar.', timeout: 'Tiempo máximo de espera, en milisegundos.',
    find: 'Entrega el primer elemento que cumple la condición, o `undefined`.', map: 'Crea otra lista transformando cada elemento.', some: 'Dice si al menos uno cumple.', every: 'Dice si todos cumplen.', length: 'Cantidad de elementos de la lista o de letras del texto.', reduce: 'Recorre la lista acumulando un resultado.', includes: 'Dice si contiene ese valor.', push: 'Agrega un elemento al final de la lista.',
    process: 'El programa que está ejecutando las pruebas.', env: 'Las variables de entorno: valores que llegan desde fuera del código.', console: 'La consola donde se imprimen mensajes.', log: 'Imprime un mensaje en la consola.', require: 'La forma antigua (CommonJS) de traer herramientas de otro archivo.',
    route: 'Intercepta peticiones que hace la página.', fulfill: 'Responde la petición con datos inventados, sin llegar al servicio.', abort: 'Corta la petición, como si no hubiera red.', continue: 'Deja seguir la petición hacia el servicio real.', setTimeout: 'Ejecuta algo después de unos milisegundos.', Promise: 'Representa un resultado que llegará después.', String: 'Convierte a texto.', Number: 'Convierte a número.',
    defineConfig: 'Ayuda a escribir la configuración de Playwright y avisa si algo no existe.', testDir: 'Carpeta donde Playwright busca las pruebas.', baseURL: 'Dirección base. Permite escribir rutas cortas como `/recaudos`.', reporter: 'Cómo se muestran los resultados.', retries: 'Cuántas veces reintenta una prueba que falla.', workers: 'Cuántos procesos corren pruebas al mismo tiempo.', trace: 'Cuándo grabar la traza de la ejecución.', screenshot: 'Cuándo guardar capturas.', url: 'La dirección.', method: 'El método HTTP.', waitForTimeout: 'Pausa fija en milisegundos. Úsala solo para depurar.', status_: '',
    Authorization: 'Encabezado con el que te identificas ante el servicio.', projects: 'Navegadores o grupos con los que corren las pruebas.', devices: 'Configuraciones listas de dispositivos y navegadores.', level: 'Nivel del título: 1 para `h1`, 2 para `h2`.',
    toLowerCase: 'Pasa el texto a minúsculas.', trim: 'Quita espacios al inicio y al final.', count: 'Entrega cuántos elementos encuentra en este instante, sin esperar.', textContent: 'Lee el texto del elemento una sola vez.', soft: 'Verificación que no detiene la prueba si falla: la anota y sigue.', getAttribute: 'Lee un atributo del elemento.', all: 'Entrega la lista de elementos encontrados.', ok: 'Dice si el código de respuesta está entre 200 y 299.',
  };
  const S = {
    '=>': 'Flecha: separa lo que recibe la función (izquierda) de lo que hace (derecha).', '...': 'Tres puntos (spread): copia aquí todos los campos o elementos de lo que sigue.', '===': 'Compara si son iguales en valor y tipo.', '!==': 'Compara si son distintos.', '&&': '«Y»: se cumplen ambas condiciones.', '||': '«O»: se cumple al menos una.', '??': 'Si lo de la izquierda es `null` o `undefined`, usa lo de la derecha.', '?.': 'Acceso opcional: si lo anterior es `null` o `undefined`, entrega `undefined` en vez de romperse.', '<=': 'Menor o igual.', '>=': 'Mayor o igual.', '<': 'Menor que.', '>': 'Mayor que.', '+': 'Suma números o une textos.', '-': 'Resta.', '*': 'Multiplica.', '/': 'Divide.', '%': 'Residuo de la división.', '!': 'Niega: convierte verdadero en falso y al revés.', '+=': 'Suma y guarda el resultado en la misma variable.', '${': 'Dentro de una plantilla de texto, abre un espacio para insertar un valor.', '++': 'Suma uno.',
  };
  function arbol(codigo) {
    const nodos = []; let ast; try { ast = BabelParser.parse(codigo, { sourceType: 'module', errorRecovery: true, allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }); } catch { return null; }
    (function ver(n, padre, clave) { if (!n || typeof n.type !== 'string') return; const y = { n, padre, clave }; nodos.push(y); for (const k of Object.keys(n)) { if (/^(loc|start|end|leadingComments|trailingComments|innerComments|extra|errors|tokens|comments)$/.test(k)) continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => ver(x, y, k)); else if (v && typeof v === 'object') ver(v, y, k); } })(ast.program, null, '');
    return nodos;
  }
  function contexto(nodos, p) { let m = null; for (const x of nodos) if (x.n.start <= p.i && x.n.end >= p.i + p.v.length && (!m || x.n.end - x.n.start <= m.n.end - m.n.start)) m = x; return m; }
  const llamada = (y) => { const c = y && y.n.type === 'CallExpression' ? y.n.callee : null; return c ? (c.type === 'MemberExpression' || c.type === 'OptionalMemberExpression' ? c.property.name : c.name) : ''; };
  const nombreFn = (n) => (n.callee ? (n.callee.property ? n.callee.property.name : n.callee.name) : '') || 'la función';
  function signo(p, y, codigo) {
    const n = y ? y.n : { type: '' }; const abre = p.v === '{' || p.v === '(' || p.v === '['; const cierre = abre ? '' : ' Cierra lo que se abrió antes.';
    if (p.v === '{' || p.v === '}') {
      const t = { ImportDeclaration: 'Llaves de importación: encierran los nombres exactos que tomas del paquete.', ExportNamedDeclaration: 'Llaves de exportación: encierran los nombres que compartes.', ObjectPattern: 'Llaves de desestructuración: sacan del objeto solo lo que nombras adentro.', ObjectExpression: 'Llaves de objeto: encierran datos en pares `nombre: valor`, parecido a un JSON.', BlockStatement: 'Llaves de bloque: encierran las instrucciones que van juntas.', ClassBody: 'Llaves de la clase: encierran su contenido.', TemplateLiteral: 'Cierra el espacio de la plantilla.' }[n.type];
      return (t || 'Llaves: agrupan.') + (n.type === 'TemplateLiteral' ? '' : cierre);
    }
    if (p.v === '(' || p.v === ')') {
      if (/Arrow|Function|ClassMethod|ObjectMethod/.test(n.type)) return 'Paréntesis de parámetros: encierran lo que la función recibe.' + cierre;
      if (/Call|New/.test(n.type)) return `Paréntesis de llamada: ejecutan \`${nombreFn(n)}\` con los datos que van adentro.` + cierre;
      if (/^(If|ForOf|While)/.test(n.type)) return n.type === 'IfStatement' ? 'Encierran la condición.' + cierre : 'Encierran qué se recorre y con qué nombre.' + cierre;
      return 'Paréntesis: agrupan una operación para que se resuelva primero.' + cierre;
    }
    if (p.v === '[' || p.v === ']') return (n.type === 'ArrayExpression' ? 'Corchetes: encierran una lista.' : n.type === 'ArrayPattern' ? 'Corchetes de desestructuración: sacan elementos por posición.' : 'Corchetes: entran a una posición de la lista o a un campo por su nombre. La lista empieza en 0.') + cierre;
    if (p.v === '.') return 'Punto: entra al objeto de la izquierda para usar algo que tiene adentro.';
    if (p.v === ',') return 'Coma: separa un elemento del siguiente.';
    if (p.v === ';') return 'Punto y coma: marca el final de la instrucción.';
    if (p.v === ':') return n.type === 'ConditionalExpression' ? 'Separa el resultado del «sí» y el del «no».' : 'Dos puntos: separan el nombre de su valor.';
    if (p.v === '?') return 'Pregunta corta: si la condición se cumple usa lo que sigue; si no, lo que va después de `:`.';
    if (p.v === '=') return n.type === 'AssignmentPattern' ? 'Valor por defecto, si no llega otro.' : 'Asigna: guarda lo de la derecha en el nombre de la izquierda. No compara.';
    return S[p.v] || 'Símbolo.';
  }
  function texto(p, y) {
    const padre = y && y.padre; const v = p.v; const fn = llamada(y) || llamada(padre);
    if (y && y.n.type === 'ImportDeclaration' || (padre && padre.n.type === 'ImportDeclaration')) return v.includes('@playwright/test') ? 'Nombre del paquete de Playwright instalado en el proyecto.' : 'Ruta del archivo de donde se importa. `./` es esta carpeta y `../` la de arriba.';
    if (y && y.n.type === 'TemplateLiteral' || v[0] === '`' || v.endsWith('`')) return 'Plantilla de texto, con acentos graves. Permite insertar valores con `${ }`.';
    const primero = padre && padre.n.arguments && padre.n.arguments[0] === y.n;
    if (primero) {
      const t = { test: 'Título de la prueba: es lo que leerás en el reporte. Describe el comportamiento esperado.', describe: 'Título del grupo.', goto: 'Dirección que se abre. Es corta porque `baseURL` ya tiene el resto.', get: 'Ruta que se consulta.', post: 'Ruta a la que se envía.', getByRole: 'El rol que se busca.', toBe: 'El valor esperado.', fill: 'Lo que se escribe en el campo.', step: 'Nombre del paso en el reporte.', route: 'Patrón de las direcciones que se interceptan. `**` significa «cualquier cosa».' }[fn];
      if (t) return t;
    }
    const clave = padre && padre.n.type === 'ObjectProperty' && padre.n.value === y.n && padre.n.key.name;
    if (clave) return `Texto: el valor de \`${clave}\`.`;
    return 'Texto literal, entre comillas. Se usa tal cual está escrito.';
  }
  function palabra(p, y) {
    const v = p.v; const padre = y && y.padre; const n = y ? y.n : {}; const t = padre ? padre.n : {};
    if (v === '____') return 'Espacio por completar.';
    if (t.type === 'ClassDeclaration' && t.id === n) return `Nombre de la clase. Por costumbre empieza con mayúscula.`;
    if (t.type === 'ClassMethod' && t.key === n && v !== 'constructor') return `Acción de la clase. Se usa con el nombre del objeto, un punto y \`${v}()\`.`;
    if (/Member/.test(t.type || '') && t.property === n && Object.prototype.hasOwnProperty.call(P, v)) return P[v];
    if (t.type === 'VariableDeclarator' && t.id === n) return `Nombre que elegimos para guardar este valor. Podría ser otro; que se entienda.`;
    if (/Arrow|Function/.test(t.type || '') && (t.params || []).includes(n)) return `Parámetro: nombre que elegimos para lo que recibe la función en cada llamada.`;
    if (padre && t.type === 'ObjectProperty' && padre.padre.n.type === 'ObjectPattern') return Object.prototype.hasOwnProperty.call(P, v) ? P[v] : `Campo que se saca del objeto y queda disponible con ese nombre.`;
    if (t.type === 'ObjectProperty' && t.key === n) return Object.prototype.hasOwnProperty.call(P, v) && v !== 'status' ? P[v] : `Campo \`${v}\` del objeto.`;
    if (Object.prototype.hasOwnProperty.call(P, v)) return P[v];
    if (/Member/.test(t.type || '') && t.property === n) { const g = padre.padre && padre.padre.n; return g && g.type === 'CallExpression' && g.callee === t ? (t.object.type === 'ThisExpression' || /\bnew\b/.test(fuente) ? `Acción \`${v}\` del objeto, definida en su clase.` : `Función \`${v}\` del objeto que está antes del punto.`) : `Campo \`${v}\` del objeto que está antes del punto.`; }
    if (t.type === 'CallExpression' && t.callee === n) return `Llama a la función \`${v}\`, creada o importada en este código.`;
    return `Nombre \`${v}\`, creado en este mismo código.`;
  }
  // Devuelve las piezas del código con su explicación.
  let fuente = '';
  function explicar(codigo) {
    fuente = codigo;
    const nodos = arbol(codigo) || [];
    return Resaltar.piezas(codigo).map((p) => {
      if (p.t === 'esp') return p;
      const y = contexto(nodos, p); let e;
      if (p.t === 'com') e = 'Comentario: lo leen las personas y JavaScript lo ignora.'; else if (p.t === 'num') e = 'Número. Va sin comillas y sin puntos de miles.'; else if (p.t === 'reg') e = 'Expresión regular: un patrón de texto entre barras. La `i` del final ignora mayúsculas.';
      else if (p.t === 'cad') e = texto(p, y); else if (p.t === 'punt') e = signo(p, y, codigo); else e = palabra(p, y);
      return { ...p, e };
    });
  }
  return { explicar, P };
})();
