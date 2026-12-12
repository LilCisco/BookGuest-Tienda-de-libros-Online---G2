# 📚 BookGuest

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-8.1%2B-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)
![Apache](https://img.shields.io/badge/Apache-D22128?logo=apache&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Storage-DD2C00?logo=firebase&logoColor=white)

**BookGuest** es una aplicación web para la venta y gestión de libros, desarrollada como proyecto universitario del curso **Ambiente Web Cliente/Servidor — SC-502**.

El sistema reúne una tienda virtual para clientes y un panel administrativo para gestionar el inventario, los usuarios, las ofertas y los pedidos. Su propósito es integrar la interacción del navegador, el procesamiento de solicitudes en PHP y la persistencia de datos en MySQL dentro de un mismo proceso de compra.

## Contenido

- [Características principales](#características-principales)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Funcionamiento del sistema](#funcionamiento-del-sistema)
- [Organización y árbol de archivos](#organización-y-árbol-de-archivos)
- [Requisitos previos](#requisitos-previos)
- [Instalación y configuración](#instalación-y-configuración)
  - [Inicio rápido con PHP](#inicio-rápido-con-php)
  - [Inicio con Apache](#inicio-con-apache)
- [Primera cuenta de administración](#primera-cuenta-de-administración)
- [Imágenes y Firebase Storage](#imágenes-y-firebase-storage)
- [Roles e idioma](#roles-e-idioma)
- [Seguridad y consistencia de datos](#seguridad-y-consistencia-de-datos)
- [Avisos importantes](#avisos-importantes)
- [Uso académico](#uso-académico)

## Características principales

### Cliente

- Registro, inicio y cierre de sesión.
- Botón para mostrar u ocultar la contraseña en el inicio de sesión.
- Edición de datos personales y fotografía de perfil.
- Catálogo de libros con búsqueda y filtrado por categoría.
- Consulta del detalle de cada libro, su precio y disponibilidad.
- Visualización de ofertas vigentes.
- Lista de favoritos.
- Carrito de compras con modificación de cantidades y eliminación de productos.
- Registro de datos de entrega y selección del método de pago.
- Confirmación de compra y generación de órdenes con formato `ORD-####`.
- Consulta del historial de pedidos y sus estados.
- Interfaz disponible en español e inglés.

### Administrador

- Dashboard con indicadores y alertas de inventario.
- Registro y edición de libros, portadas, precios y existencias.
- Administración de información bibliográfica, ISBN y ubicación física.
- Registro y edición de usuarios, con asignación de roles.
- Consulta de pedidos y actualización de su estado.
- Restitución de existencias al cancelar un pedido.
- Creación y modificación de ofertas con porcentaje de descuento y fechas de vigencia.
- Búsqueda, filtros, selección de registros y paginación en los listados administrativos.
- Configuración de la cuenta y fotografía del administrador.
- Navegación y cabecera visibles durante el desplazamiento del contenido.

## Tecnologías utilizadas

| Área | Tecnología y uso |
| --- | --- |
| Estructura de las páginas | HTML5. |
| Estilos y adaptación a pantallas | CSS3 propio. |
| Interacción del navegador | JavaScript y Fetch API. |
| Procesamiento del servidor | PHP 8.1 o superior. |
| Acceso a datos | PDO con consultas preparadas. |
| Base de datos | MySQL 8.0. |
| Servidor web local | Apache y PHP de XAMPP. |
| Almacenamiento de imágenes | Firebase Storage. |
| Iconos | Font Awesome Free 7.2.0 mediante jsDelivr. |
| Autenticación y autorización | Sesiones PHP y comprobación de roles. |
| Idiomas | Textos en español e inglés seleccionados desde PHP. |
| Entorno de desarrollo | Visual Studio Code. |
| Control de versiones | Git y publicación del código en GitHub. |

Los estilos, menús, avisos y el carrusel se implementan con CSS y JavaScript del proyecto. El navegador descarga la hoja de estilos y las fuentes de los iconos desde [jsDelivr](https://www.jsdelivr.com/package/npm/@fortawesome/fontawesome-free). La aplicación fija la versión y verifica la integridad de la hoja de estilos.

## Funcionamiento del sistema

1. **Registro y acceso.** El usuario crea su cuenta y accede mediante su correo y contraseña. El sistema identifica su rol y abre la tienda o el panel administrativo.
2. **Selección de libros.** El cliente consulta el catálogo, revisa las ofertas, guarda favoritos y añade libros al carrito.
3. **Revisión del carrito.** El sistema calcula los importes y comprueba las cantidades solicitadas frente a las existencias disponibles.
4. **Confirmación de compra.** El cliente completa los datos de entrega y elige tarjeta o efectivo contra entrega. PHP vuelve a verificar los precios y la disponibilidad antes de registrar la operación.
5. **Creación del pedido.** Una transacción guarda la orden y sus detalles, conserva los precios aplicados, descuenta las existencias y cierra el carrito utilizado.
6. **Seguimiento.** El cliente consulta sus órdenes y el administrador actualiza sus estados. Al cancelar un pedido, el sistema devuelve las unidades al inventario.

Los importes se muestran en **colones costarricenses (₡)**. La interfaz presenta los estados **Abierto**, **En entrega**, **Entregado** y **Cancelado**. Los estados internos `Pendiente` y `Pagado` se agrupan visualmente como **Abierto**.

> Los métodos de pago forman parte de la simulación académica. La aplicación registra el método seleccionado y genera el pedido; no realiza cargos bancarios ni solicita números de tarjeta.

## Organización y árbol de archivos

La pantalla de acceso está en [`public/login.html`](public/login.html). Requiere JavaScript para que [`public/js/login.js`](public/js/login.js) solicite a [`public/api/login.php`](public/api/login.php) el idioma y el token de sesión y envíe las credenciales con `fetch`. PHP valida el formulario y devuelve la ruta del panel correspondiente al rol.

`public/index.php` recibe la navegación y selecciona las vistas PHP de `views/`. Al abrir la aplicación sin sesión, dirige a la pantalla HTML. `public/api/` procesa los formularios y `app/` concentra la conexión, la autenticación y la lógica de negocio.
<!-- Al mover archivos, revisar este árbol y las rutas que cargan public/index.php y views/layout.php. -->

```text
bookguest-php/
├── app/
│   ├── bootstrap.php             # Sesiones, seguridad y funciones compartidas
│   ├── catalogo.php              # Libros, favoritos, precios y ofertas
│   ├── conexion.php              # Conexión y operaciones PDO
│   ├── cuentas.php               # Autenticación y gestión de cuentas
│   ├── firebase.php              # Almacenamiento remoto de imágenes
│   └── pedidos.php               # Carrito, compras, pedidos y existencias
├── database/
│   └── esquema.sql              # Tablas, relaciones y roles iniciales
├── public/
│   ├── api/
│   │   ├── admin.php
│   │   ├── cliente.php
│   │   ├── cuenta.php
│   │   └── login.php
│   ├── css/
│   │   ├── account-orders.css
│   │   ├── admin-panels.css
│   │   ├── base.css              # Estilos base para los elementos HTML
│   │   ├── client-catalog.css
│   │   ├── estilos.css
│   │   ├── layout.css
│   │   ├── original-admin.css
│   │   ├── original-auth.css
│   │   └── original-cliente.css
│   ├── js/
│   │   ├── account-orders.js
│   │   ├── admin-panels.js
│   │   ├── app.js
│   │   ├── client-catalog.js
│   │   └── login.js             # Sesión del formulario, envío y visibilidad de la contraseña
│   ├── index.php                # Entrada de la aplicación
│   └── login.html               # Pantalla de acceso
├── views/
│   ├── admin.php
│   ├── catalogo.php
│   ├── componentes.php
│   ├── compras.php
│   ├── cuenta.php
│   ├── layout.php
│   ├── pedidos.php
│   └── usuarios.php
├── .gitignore
├── config.example.php           # Plantilla de configuración
├── config.local.php             # Configuración privada; se crea en cada equipo
└── README.md
```

`config.local.php` aparece en el árbol para mostrar la estructura de una instalación local. Está excluido de Git y se genera a partir de [config.example.php](config.example.php).

## Requisitos previos

- PHP 8.1 o superior. Los comandos de esta guía usan PHP de XAMPP.
- Un servidor MySQL 8.0 y acceso para crear la base de datos y su usuario.
- MySQL Workbench para ejecutar el esquema y administrar la base.
- Git para obtener el código y gestionar sus versiones.
- Un proyecto de Firebase con Storage habilitado y una cuenta de servicio autorizada para trabajar con el bucket.
- Conexión a Internet para cargar y consultar las imágenes de Firebase.
- Un navegador actualizado. El entorno utilizado para desarrollar el proyecto es Visual Studio Code.

En PHP deben estar habilitados `PDO`, `pdo_mysql`, `mbstring`, `fileinfo` y `openssl`. La integración con Firebase utiliza conexiones HTTPS y requiere `allow_url_fopen` habilitado y un archivo de certificados CA configurado.

## Instalación y configuración

### 1. Preparar el proyecto

Clone este repositorio y abra la carpeta `bookguest-php` en Visual Studio Code. La carpeta que se publica en el servidor es `public/`.

### 2. Crear la base de datos

Desde una conexión administrativa de MySQL Workbench, ejecute el siguiente ejemplo con una contraseña propia:

```sql
CREATE DATABASE bookguest_sc502
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'bookguest_sc502'@'127.0.0.1'
  IDENTIFIED BY 'REEMPLAZAR_POR_UNA_CLAVE_PROPIA';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON bookguest_sc502.*
  TO 'bookguest_sc502'@'127.0.0.1';
```

Seleccione `bookguest_sc502` como esquema activo y ejecute [database/esquema.sql](database/esquema.sql).

> El esquema se instala sobre una base vacía. Crea las tablas, sus relaciones y los roles del sistema. Los usuarios, libros y pedidos se registran posteriormente desde la aplicación.

### 3. Configurar la conexión y Firebase

Desde la raíz del proyecto, cree la configuración local:

```powershell
Copy-Item .\config.example.php .\config.local.php
```

Complete el archivo con los datos de su entorno. Ejemplo de estructura:

```php
<?php

return [
    'host' => '127.0.0.1',
    'port' => 3306,
    'database' => 'bookguest_sc502',
    'user' => 'bookguest_sc502',
    'password' => 'REEMPLAZAR_POR_UNA_CLAVE_PROPIA',
    'firebase' => [
        'bucket' => 'mi-proyecto.firebasestorage.app',
        'credentials' => 'C:/credenciales/firebase-admin.json',
        'prefix' => 'bookguest-php',
    ],
];
```

| Parámetro | Descripción |
| --- | --- |
| `host` y `port` | Dirección y puerto del servidor MySQL. |
| `database` | Base de datos donde se ejecutó el esquema. |
| `user` y `password` | Credenciales MySQL de la aplicación. |
| `firebase.bucket` | Nombre exacto del bucket de Firebase Storage. |
| `firebase.credentials` | Ruta absoluta al JSON de una cuenta de servicio autorizada. |
| `firebase.prefix` | Carpeta principal para las imágenes nuevas dentro del bucket. |

Los valores del ejemplo deben sustituirse por los datos reales del entorno. El puerto debe corresponder al servicio MySQL configurado en ese equipo.

### 4. Preparar PHP en XAMPP

Revise las extensiones requeridas en `php.ini` y configure las cargas y conexiones HTTPS. Adapte la ruta del certificado a la instalación de XAMPP:

```ini
allow_url_fopen = On
file_uploads = On
upload_max_filesize = 2M
post_max_size = 4M
openssl.cafile = "C:/xampp/apache/bin/curl-ca-bundle.crt"
```

### Inicio rápido con PHP

Una vez preparados MySQL, `config.local.php` y PHP, compruebe que el servicio de MySQL esté en ejecución. En Windows, si está registrado como `MySQL80`, puede consultar su estado con `Get-Service MySQL80`.

Abra PowerShell en la carpeta `bookguest-php` y ejecute el servidor de desarrollo de PHP. Si XAMPP está en otra carpeta, ajuste la ruta al ejecutable.

```powershell
& 'C:\xampp\php\php.exe' -S 127.0.0.1:8000 -t public
```

Abra [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Deje PowerShell abierto mientras usa BookGuest y pulse `Ctrl+C` para detener el servidor.

### Inicio con Apache

Agregue un alias en `httpd.conf`, sustituyendo la ruta de ejemplo por la carpeta `public/` del proyecto:

```apache
Alias /bookguest "C:/ruta/BookGuest/public"

<Directory "C:/ruta/BookGuest/public">
    Options -Indexes
    AllowOverride None
    Require local
    DirectoryIndex index.php
</Directory>
```

La carpeta pública debe ser **`public/`**. Los archivos de configuración, las reglas de la aplicación y el esquema SQL permanecen fuera de la carpeta publicada.

Inicie o reinicie Apache desde XAMPP y compruebe que el servidor MySQL esté disponible. Abra [http://localhost/bookguest/](http://localhost/bookguest/).

Si Apache utiliza un puerto diferente, inclúyalo en la dirección del navegador.

## Primera cuenta de administración

Las cuentas creadas desde el registro reciben el rol de cliente. Para preparar el primer administrador de una instalación nueva:

1. Registre una cuenta desde la aplicación y cierre sesión.
2. En MySQL Workbench, seleccione la base de BookGuest.
3. Ejecute la siguiente instrucción, sustituyendo el correo por el de la cuenta recién registrada:

   ```sql
   UPDATE usuario_rol AS ur
   JOIN usuario AS u ON u.id_usuario = ur.id_usuario
   JOIN rol AS r ON r.nombre = 'ROLE_ADMIN'
   SET ur.id_rol = r.id_rol
   WHERE u.email = 'CORREO_DE_LA_CUENTA_REGISTRADA';
   ```

4. Inicie sesión nuevamente para acceder al panel administrativo.

El administrador podrá registrar libros y administrar los usuarios desde la interfaz.

## Imágenes y Firebase Storage

Las portadas de libros y fotografías de perfil se almacenan en **Firebase Storage**. MySQL conserva sus URL de descarga para mostrarlas en las vistas.

Con el prefijo de ejemplo, las cargas se organizan así:

```text
bookguest-php/
├── libros/
└── perfiles/
```

La carga se realiza desde PHP con las credenciales de la cuenta de servicio. El archivo JSON permanece en el servidor, fuera de `public/` y del repositorio.

Las imágenes admitidas son **JPG, PNG y WebP**, con un máximo de **2 MB** y dimensiones de hasta **5000 × 5000 píxeles**. El registro de un libro nuevo requiere una portada.

Para consultar imágenes existentes, `firebase.bucket` debe coincidir con el bucket de las URL guardadas en la base de datos. Las URL de descarga contienen un token de acceso a la imagen y deben compartirse de forma controlada.

## Roles e idioma

| Rol | Acceso |
| --- | --- |
| `ROLE_CLIENTE` | Tienda, favoritos, carrito, pedidos y configuración de la cuenta. |
| `ROLE_ADMIN` | Dashboard, inventario, usuarios, pedidos, ofertas y configuración administrativa. |

La interfaz está disponible en **español** e **inglés**. La preferencia se guarda en la sesión. Las vistas PHP usan la función compartida `tr()` y la pantalla HTML de acceso aplica el idioma que devuelve la API.

## Seguridad y consistencia de datos

El sistema implementa las siguientes medidas:

- Autenticación con `password_hash()` y `password_verify()`.
- Renovación del identificador de sesión al iniciar sesión.
- Autorización por rol y comprobación del propietario de los pedidos.
- Tokens CSRF en las operaciones que modifican datos.
- Consultas preparadas mediante PDO.
- Validación en PHP y escape del contenido que se muestra en HTML.
- Cookies de sesión con `HttpOnly` y `SameSite=Lax`; `Secure` cuando la conexión utiliza HTTPS.
- Validación del tipo, tamaño y dimensiones de las imágenes.
- Transacciones y bloqueos de filas para actualizar pedidos y existencias conjuntamente.
- Revisión de la cotización antes de confirmar una compra y conservación del precio aplicado en el detalle del pedido.

## Avisos importantes

- **Configuración privada.** Cada equipo necesita su propio `config.local.php`. Este archivo está excluido de Git.
- **Credenciales.** Mantenga las contraseñas, claves privadas y archivos de cuentas de servicio fuera del repositorio. Revise los archivos que se van a publicar con `git status`.
- **Datos iniciales.** El repositorio contiene el esquema de instalación. Las cuentas y el catálogo se crean desde la aplicación; no se incluyen credenciales de demostración.
- **Pagos.** La selección de tarjeta o efectivo simula el proceso de compra y no está conectada a una pasarela bancaria.
- **Publicación.** La ejecución requiere un servidor compatible con PHP, conexión a MySQL y acceso a Firebase Storage. Para un entorno público, configure HTTPS y los permisos del servidor correspondientes.
- **Iconos.** La carga inicial requiere acceso a jsDelivr. Consulta la [licencia de Font Awesome Free](https://fontawesome.com/license/free).

## Uso académico

BookGuest se desarrolla con fines educativos para aplicar conocimientos de programación web cliente/servidor, bases de datos relacionales, control de acceso y trabajo colaborativo con Git.

El proyecto representa una librería virtual académica y no procesa transacciones bancarias reales.
