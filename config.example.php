<?php
// Copie esta plantilla como config.local.php y complete los valores para su instalación.

return [
    // Estos datos apuntan al MySQL donde se ejecutó database/esquema.sql.
    'host' => '127.0.0.1',
    'port' => 3306,
    'database' => 'bookguest_sc502',
    'user' => 'bookguest_sc502',
    'password' => '',
    // Aquí va el bucket y la ruta al JSON de la cuenta de servicio. Guarde ese archivo fuera de public/.
    'firebase' => [
        'bucket' => '',
        'credentials' => '',
        'prefix' => 'bookguest-php',
    ],
];
