<?php
// Los formularios de tienda llegan aquí. La cuenta que está en sesión es la dueña de los favoritos y el carrito.


require_once dirname(__DIR__, 2) . '/app/bootstrap.php';
require_once dirname(__DIR__, 2) . '/app/catalogo.php';
require_once dirname(__DIR__, 2) . '/app/pedidos.php';

$action = textInput($_POST, 'accion');
$id = (int) textInput($_POST, 'id');
$from = textInput($_POST, 'volver');
$page = match ($action) {
    'favorito' => in_array($from, ['favoritos', 'inicio', 'catalogo'], true) ? $from : 'libro',
    'comprar' => 'factura',
    default => 'carrito',
};
// Un favorito se puede cambiar desde varias pantallas. Guardamos lo necesario para regresar al mismo detalle o listado.
$params = match ($page) {
    'libro' => ['id' => max(1, (int) textInput($_POST, 'detalle') ?: $id)],
    'catalogo', 'favoritos' => array_intersect_key($_POST, array_flip(['q', 'categoria', 'pagina'])),
    default => [],
};
// Obtiene el ID del cliente de la sesión antes de modificar sus favoritos, su carrito o sus pedidos.
finishAction($page, $params, function () use ($action) {
    $account = requireRole(CLIENT);
    $userId = (int) $account['id_usuario'];
    // La confirmación se ocupa del carrito entero y por eso todavía no se pide el ID de un libro.
    if ($action === 'comprar') {
        $orderId = checkout($userId, $_POST);
        go('compra-confirmada', ['id' => $orderId]);
    }
    $bookId = integer($_POST, 'id');
    if ($action === 'favorito') {
        setFavorite($userId, $bookId, textInput($_POST, 'activo') === '1');
        return tr('Preferencia actualizada.', 'Preference updated.');
    }
    if (in_array($action, ['agregar', 'actualizar', 'quitar'], true)) {
        $quantity = $action === 'quitar' ? 0 : integer($_POST, 'cantidad', 1, 2147483647);
        updateCart($userId, $bookId, $action, $quantity);
        return tr('Carrito actualizado.', 'Cart updated.');
    }
    throw new AppError(tr('Operación inválida.', 'Invalid operation.'), 400);
});
