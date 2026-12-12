<?php
// login.html es estático. Este endpoint le da los datos de sesión y recibe los intentos de acceso.


require_once dirname(__DIR__, 2) . '/app/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $account = user();
        if ($account) {
            jsonReply(['redirect' => url($account['rol'] === ADMIN ? 'dashboard' : 'inicio')]);
        }
        // Si un POST anterior dejó un aviso para el acceso, se entrega una vez y se retira de la sesión.
        $notice = $_SESSION['flash'][0] ?? null;
        unset($_SESSION['flash']);
        jsonReply(['lang' => tr('es', 'en'), 'csrf' => csrf(), 'notice' => $notice]);
    } catch (Throwable $error) {
        [$status, $message] = problem($error);
        jsonReply(['error' => $message], $status);
    }
}

// El formulario con fetch espera una ruta en JSON. El POST normal usa la redirección de PHP.
$asJson = str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json');
if ($asJson) {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        checkPost(is_array($data) ? $data : []);
        jsonReply(['redirect' => url(authenticate($data))]);
    } catch (Throwable $error) {
        [$status, $message] = problem($error);
        jsonReply(['error' => $message], $status);
    }
}
// En el envío convencional, autentica las credenciales y redirige a la página que corresponde al rol.
finishAction('login', [], function () {
    go(authenticate($_POST));
});
