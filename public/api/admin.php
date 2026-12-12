<?php
// Recibe los formularios del panel. Cada acción comprueba el acceso de administrador antes de guardar.


require_once dirname(__DIR__, 2) . '/app/bootstrap.php';
require_once dirname(__DIR__, 2) . '/app/catalogo.php';
require_once dirname(__DIR__, 2) . '/app/pedidos.php';

$action = textInput($_POST, 'accion');
$id = max(0, (int) textInput($_POST, 'id'));
// Si hay un error de formulario, se vuelve a la pantalla donde se puede corregir.
$page = match ($action) {
    'libro' => 'editar-libro',
    'oferta', 'finalizar' => 'ofertas',
    'usuario' => 'editar-usuario',
    'estado' => 'pedido-admin',
    default => 'dashboard',
};
// Comprueba el rol y usa el ID del formulario para ejecutar la operación elegida en el panel.
finishAction($page, ['id' => $id], function () use ($action) {
    requireRole(ADMIN);
    $id = integer($_POST, 'id', 0);
    switch ($action) {
        case 'libro':
            // Pasa la URL de la portada a la ficha y deja que saveWithImage() retire la carga si falla el guardado.
            $savedId = saveWithImage('libros', fn ($image) => saveBook($id, $_POST, $image));
            // El inventario lee este dato después de redirigir y muestra la ficha guardada en modo lectura.
            $_SESSION['admin_confirmation'] = ['kind' => 'libro', 'id' => $savedId, 'created' => $id === 0];
            go('inventario');
        case 'oferta':
            saveOffer($id, $_POST);
            flash(tr('Oferta guardada.', 'Offer saved.'));
            go('ofertas');
        case 'finalizar':
            // Desactiva la oferta solo si pertenece al libro seleccionado.
            transaction(function () use ($id) {
                // Finalizar una oferta toma el mismo bloqueo del libro que se usa para guardarla.
                lockBook($id);
                sql('UPDATE oferta SET activo = 0 WHERE id_oferta = ? AND id_libro = ?', [integer($_POST, 'oferta'), $id]);
            });
            flash(tr('Oferta finalizada.', 'Offer ended.'));
            go('ofertas');
        case 'usuario':
            // Guarda el perfil con el rol y el estado elegidos por el administrador, junto con la foto si se adjuntó.
            $savedId = saveWithImage('perfiles', fn ($image) => saveAccount($_POST, $id, textInput($_POST, 'rol'), textInput($_POST, 'activo') === '1', $image));
            $_SESSION['admin_confirmation'] = ['kind' => 'usuario', 'id' => $savedId, 'created' => $id === 0];
            go('usuarios');
        case 'estado':
            setOrderState($id, textInput($_POST, 'estado'));
            go('pedido-admin', ['id' => $id, 'confirmado' => 1]);
        default:
            throw new AppError(tr('Operación inválida.', 'Invalid operation.'), 400);
    }
});
