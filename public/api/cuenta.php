<?php
// Aquí llegan las acciones de cuenta que comparten la tienda y el panel de administración.


require_once dirname(__DIR__, 2) . '/app/bootstrap.php';

$action = textInput($_POST, 'accion');
$page = match ($action) {
    'registro' => 'registro',
    'guardar' => 'perfil',
    default => 'login',
};
// Procesa el registro, la edición del perfil o la salida y redirige a la pantalla correspondiente.
finishAction($page, $action === 'guardar' ? ['editar' => 1] : [], function () use ($action) {
    switch ($action) {
        // El registro público asigna siempre el rol de cliente.
        case 'registro':
            saveAccount($_POST, 0, CLIENT, true);
            go('registro-confirmado');
        case 'guardar':
            $account = user();
            if (!$account) {
                throw new AppError(tr('Inicie sesión para continuar.', 'Sign in to continue.'), 401);
            }
            // Se guarda el perfil de la cuenta abierta. El argumento de rol queda en null para conservar su acceso actual.
            saveWithImage('perfiles', fn ($image) => saveAccount($_POST, (int) $account['id_usuario'], null, true, $image));
            go('perfil', ['confirmado' => 1]);
        // Al salir se quitan los datos de sesión y la cookie que permitía reutilizarla.
        case 'salir':
            $_SESSION = [];
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 3600, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
            session_destroy();
            go('login');
        default:
            throw new AppError(tr('Operación inválida.', 'Invalid operation.'), 400);
    }
});
