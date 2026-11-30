# DEPSA — Diseño de escritorio y responsive

Proyecto de demostración inspirado en la referencia de escritorio de Despensa Peruana S.A.

## Abrir en Visual Studio Code
1. Descomprimir el ZIP.
2. Abrir la carpeta `DEPSA_ESCRITORIO_RESPONSIVE` en Visual Studio Code.
3. Abrir `index.html` mediante Live Server (o con doble clic).
4. Iniciar sesión con cualquier usuario y contraseña. Es una **demo**, no un sistema de autenticación seguro.

## Módulos
- Inicio y dashboard con indicadores reales de los datos locales y gráfico ilustrativo.
- CRUD de clientes, vendedores y productos.
- Compras que incrementan stock.
- Pedidos que descuentan stock y eliminación que lo restaura.
- Menú lateral en escritorio, menú plegable y navegación inferior en móvil.

Los datos se almacenan en `localStorage` del navegador. No existe un servidor ni SQL Server en esta versión. Bootstrap 5 CSS y Bootstrap Icons se incluyen localmente. No utilizar datos personales reales para producción.

## Colores
Azul oscuro #071D49, azul claro #6198D9, blanco #FFFFFF.

## Nota visual
El diseño reproduce la estructura, los colores y los componentes de la referencia, pero los gráficos e ilustraciones se han adaptado a HTML/SVG y no son una copia píxel por píxel.

## Analítica web (nuevo)
- Menú **Analítica web**: vistas de pantalla, sesiones, pantallas por sesión, tiempo medio, sesiones que crean un pedido, exportaciones, gráfico por día, dispositivos, pantallas más vistas y acciones frecuentes.
- Periodos de 7, 14 y 30 días, interruptor de datos de muestra, descarga CSV y borrado de datos reales.
- Los eventos reales se guardan **solo en el navegador** (localStorage). No es Google Analytics por defecto.
- Para enviar también a **Google Analytics 4**: en `index.html` cambia `gaId:""` por tu ID (`G-XXXXXXXXXX`). Mismo cambio en `DEPSA_MOVIL_validado/index.html`.
- La app móvil tiene la misma pantalla (menú ☰ → Analítica web).
