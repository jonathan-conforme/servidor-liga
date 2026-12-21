<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\Auth\RegistroLigaController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Publico\PortalLigaController;
use App\Http\Controllers\Publico\PushSuscripcionController;
use App\Http\Controllers\SuperAdmin\PagoController;
use App\Http\Controllers\SuperAdmin\PlanController;
use App\Http\Controllers\SuperAdmin\SuscripcionController;
use App\Http\Controllers\SuperAdmin\TenantController;
use App\Http\Controllers\Tenant\ArbitroController;
use App\Http\Controllers\Tenant\CampeonController;
use App\Http\Controllers\Tenant\CategoriaController;
use App\Http\Controllers\Tenant\ConfiguracionController;
use App\Http\Controllers\Tenant\EquipoController;
use App\Http\Controllers\Tenant\EventoPartidoController;
use App\Http\Controllers\Tenant\GaleriaController;
use App\Http\Controllers\Tenant\GoleadorController;
use App\Http\Controllers\Tenant\InscripcionController;
use App\Http\Controllers\Tenant\JornadaController;
use App\Http\Controllers\Tenant\JugadorController;
use App\Http\Controllers\Tenant\NoticiaController;
use App\Http\Controllers\Tenant\BienvenidaController;
use App\Http\Controllers\Tenant\OnboardingController;
use App\Http\Controllers\Tenant\PartidoArbitroController;
use App\Http\Controllers\Tenant\PartidoController;
use App\Http\Controllers\Tenant\PatrocinadorController;
use App\Http\Controllers\Tenant\TablaPosicionesController;
use App\Http\Controllers\Tenant\TorneoController;
use App\Http\Controllers\Tenant\TransferenciaController;
use App\Http\Controllers\Tenant\UsuarioController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('registro-liga.create'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', DashboardController::class)->middleware(['auth', 'verified'])->name('dashboard');

// AUTOSERVICIO DE LIGAS (correo + PIN y Google OAuth)
Route::middleware('guest')->group(function () {
    Route::get('/registro-liga', [RegistroLigaController::class, 'create'])->name('registro-liga.create');
    Route::post('/registro-liga', [RegistroLigaController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('registro-liga.store');
    Route::get('/registro-liga/verificar', [RegistroLigaController::class, 'pin'])
        ->name('registro-liga.pin');
    Route::post('/registro-liga/verificar', [RegistroLigaController::class, 'verificar'])
        ->middleware('throttle:10,1')
        ->name('registro-liga.verificar');
    Route::post('/registro-liga/reenviar', [RegistroLigaController::class, 'reenviar'])
        ->middleware('throttle:5,1')
        ->name('registro-liga.reenviar');

    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
    Route::get('/registro-liga/google/completar', [GoogleAuthController::class, 'mostrarCompletar'])
        ->name('registro-liga.google.completar');
    Route::post('/registro-liga/google/completar', [GoogleAuthController::class, 'guardarCompletar'])
        ->name('registro-liga.google.completar.store');
});

// PORTAL PÚBLICO DE LIGAS (Sin login requerido)
Route::get('/ligas', [PortalLigaController::class, 'directorio'])->name('public.ligas.index');
Route::get('/ligas/{tenant:slug}', [PortalLigaController::class, 'show'])->name('public.ligas.show');
Route::post('/ligas/{tenant:slug}/push', [PushSuscripcionController::class, 'store'])->middleware('throttle:20,1');
Route::delete('/ligas/{tenant:slug}/push', [PushSuscripcionController::class, 'destroy'])->middleware('throttle:20,1');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:Super Admin'])
    ->prefix('superadmin')
    ->name('superadmin.')
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('SuperAdmin/Dashboard'))->name('dashboard');

        Route::resource('planes', PlanController::class)->names('plan');

        Route::resource('suscripciones', SuscripcionController::class)
            ->parameters(['suscripciones' => 'suscripcion']);
        Route::prefix('suscripciones/{suscripcion}')->name('suscripciones.')->group(function () {
            Route::patch('activar', [SuscripcionController::class, 'activar'])->name('activar');
            Route::patch('suspender', [SuscripcionController::class, 'suspender'])->name('suspender');
            Route::patch('cancelar', [SuscripcionController::class, 'cancelar'])->name('cancelar');
        });

        Route::resource('pagos', PagoController::class);
        Route::patch('pagos/{pago}/aprobar', [PagoController::class, 'aprobar'])->name('pagos.aprobar');
        Route::patch('pagos/{pago}/anular', [PagoController::class, 'anular'])->name('pagos.anular');

        Route::resource('tenants', TenantController::class);
    });

Route::middleware(['auth', 'role:Administrador Liga|Editor|Operador'])
    ->prefix('tenant')
    ->name('tenant.')
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Tenant/Dashboard'))->name('dashboard');

        // CATEGORÍAS
        Route::resource('categorias', CategoriaController::class)->only(['index'])->middleware('permission:categorias.ver');
        Route::resource('categorias', CategoriaController::class)->only(['store', 'update', 'destroy'])->middleware('permission:categorias.editar');

        // EQUIPOS
        Route::resource('equipos', EquipoController::class)->only(['index'])->middleware('permission:equipos.ver');
        Route::resource('equipos', EquipoController::class)->only(['store', 'update', 'destroy'])->middleware('permission:equipos.editar');

        // JUGADORES
        Route::resource('jugadores', JugadorController::class)->parameters(['jugadores' => 'jugador'])
            ->only(['index'])->middleware('permission:jugadores.ver');
        Route::resource('jugadores', JugadorController::class)->parameters(['jugadores' => 'jugador'])
            ->only(['store', 'update', 'destroy'])->middleware('permission:jugadores.editar');

        // TORNEOS
        Route::resource('torneos', TorneoController::class)->only(['index', 'show'])->middleware('permission:torneos.ver');
        Route::resource('torneos', TorneoController::class)->only(['store', 'update', 'destroy'])->middleware('permission:torneos.editar');

        // INSCRIPCIONES
        Route::get('inscripciones/buscar-jugadores', [InscripcionController::class, 'buscarJugadoresDisponibles'])
            ->middleware('permission:inscripciones.ver')->name('inscripciones.buscar-jugadores');
        Route::resource('inscripciones', InscripcionController::class)->only(['index'])->middleware('permission:inscripciones.ver');
        Route::resource('inscripciones', InscripcionController::class)->only(['store', 'destroy'])->middleware('permission:inscripciones.editar');
        Route::post('inscripciones/roster', [InscripcionController::class, 'storeRoster'])
            ->middleware('permission:inscripciones.editar')->name('inscripciones.roster.store');
        Route::post('inscripciones/sortear-grupos', [InscripcionController::class, 'sortearGrupos'])
            ->middleware('permission:inscripciones.editar')->name('inscripciones.sortear-grupos');
        Route::patch('inscripciones/{inscripcion}/grupo', [InscripcionController::class, 'asignarGrupo'])
            ->middleware('permission:inscripciones.editar')->name('inscripciones.asignar-grupo');
        Route::get('/inscripciones/{inscripcion}/jugadores', [InscripcionController::class, 'jugadoresRoster'])
            ->name('inscripciones.roster.jugadores');

        // JORNADAS
        Route::resource('jornadas', JornadaController::class)->only(['index'])->middleware('permission:jornadas.ver');
        Route::resource('jornadas', JornadaController::class)->only(['update'])->middleware('permission:jornadas.editar');

        // PARTIDOS
        Route::get('partidos', [PartidoController::class, 'index'])
            ->middleware('permission:partidos.ver')->name('partidos.index');
        Route::put('partidos/{partido}', [PartidoController::class, 'update'])
            ->middleware('permission:partidos.editar')->name('partidos.update');
        Route::post('partidos/generar-fixture', [PartidoController::class, 'generarFixture'])
            ->middleware('permission:partidos.fixture')->name('partidos.generar-fixture');
        Route::put('partidos/{partido}/arbitros', [PartidoArbitroController::class, 'sync'])
            ->middleware('permission:partidos.arbitros')->name('partidos.arbitros.sync');
        Route::post('partidos/generar-playoffs', [PartidoController::class, 'generarPlayoffs'])
            ->middleware('permission:partidos.fixture')->name('partidos.generar-playoffs');
        Route::delete('partidos/deshacer-playoffs', [PartidoController::class, 'deshacerPlayoffs'])
            ->middleware('permission:partidos.fixture')->name('partidos.deshacer-playoffs');

        // Panel en vivo
        Route::middleware('permission:partidos.en_vivo')->group(function () {
            Route::get('partidos/{partido}/en-vivo', [EventoPartidoController::class, 'show'])->name('partidos.en-vivo');
            Route::post('partidos/{partido}/eventos', [EventoPartidoController::class, 'store'])->name('partidos.eventos.store');
            Route::delete('partidos/{partido}/eventos/{evento}', [EventoPartidoController::class, 'destroy'])->name('partidos.eventos.destroy');
        });

        // TABLAS
        Route::get('tablas', [TablaPosicionesController::class, 'index'])
            ->middleware('permission:partidos.ver')
            ->name('tablas.index');

        Route::get('goleadores', [GoleadorController::class, 'index'])
            ->middleware('permission:partidos.ver')
            ->name('goleadores.index');

        // ÁRBITROS
        Route::resource('arbitros', ArbitroController::class)->only(['index'])->middleware('permission:arbitros.ver');
        Route::resource('arbitros', ArbitroController::class)->only(['store', 'update', 'destroy'])->middleware('permission:arbitros.editar');

        // CONFIGURACIÓN
        Route::get('configuracion', [ConfiguracionController::class, 'index'])->name('configuracion.index');
        Route::post('configuracion', [ConfiguracionController::class, 'update'])->name('configuracion.update');

        // BIENVENIDA (términos, plan y nombre): una sola vez, antes de la guía de inicio
        Route::get('/bienvenida', [BienvenidaController::class, 'show'])->name('bienvenida.show');
        Route::post('/bienvenida', [BienvenidaController::class, 'store'])->name('bienvenida.store');

        Route::get('/onboarding', [OnboardingController::class, 'index'])
            ->name('onboarding.index');
        Route::post('/onboarding/completar', [OnboardingController::class, 'completar'])
            ->name('onboarding.completar');
        Route::post('/onboarding/torneo-categoria', [OnboardingController::class, 'guardarTorneoCategoria'])
            ->middleware(['permission:torneos.editar', 'permission:categorias.editar'])
            ->name('onboarding.torneo-categoria');

        // USUARIOS: solo el administrador de la liga
        Route::middleware('role:Administrador Liga')->group(function () {
            Route::resource('usuarios', UsuarioController::class)
                ->only(['index', 'store', 'update'])
                ->parameters(['usuarios' => 'usuario']);
            Route::patch('usuarios/{usuario}/estado', [UsuarioController::class, 'estado'])->name('usuarios.estado');
        });

        Route::resource('campeones', CampeonController::class)
            ->parameters(['campeones' => 'campeon'])
            ->except(['create', 'show', 'edit']);

        Route::resource('noticias', NoticiaController::class)
            ->except(['create', 'show', 'edit']);

        Route::resource('galerias', GaleriaController::class)
            ->except(['create', 'show', 'edit']);
        Route::delete('fotos/{foto}', [GaleriaController::class, 'destroyFoto'])
            ->name('fotos.destroy');

        Route::resource('patrocinadores', PatrocinadorController::class)
            ->parameters(['patrocinadores' => 'patrocinador'])
            ->except(['create', 'show', 'edit']);

        Route::resource('transferencias', TransferenciaController::class)
            ->except(['create', 'show', 'edit']);
    });

require __DIR__.'/auth.php';
