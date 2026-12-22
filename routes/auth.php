<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\LoginCodigoController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\VerifyEmailController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    // El registro abierto creaba usuarios sin liga ni rol. Ahora todo alta pasa por /registro-liga
    // (correo + código). El GET se redirige para no romper enlaces viejos; el POST ya no existe.
    Route::get('register', fn () => redirect('/registro-liga', 301))->name('register');

    Route::get('login', [AuthenticatedSessionController::class, 'create'])
        ->name('login');

    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    // Entrar con el correo: código de 6 dígitos, sin contraseña
    Route::post('login/codigo', [LoginCodigoController::class, 'solicitar'])
        ->middleware('throttle:6,1')
        ->name('login.codigo.solicitar');
    Route::post('login/codigo/verificar', [LoginCodigoController::class, 'verificar'])
        ->middleware('throttle:10,1')
        ->name('login.codigo.verificar');
    Route::post('login/codigo/reenviar', [LoginCodigoController::class, 'reenviar'])
        ->middleware('throttle:6,1')
        ->name('login.codigo.reenviar');
    Route::post('login/codigo/cambiar', [LoginCodigoController::class, 'cambiarCorreo'])
        ->name('login.codigo.cambiar');

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])
        ->name('password.request');

    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
        ->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])
        ->name('password.reset');

    Route::post('reset-password', [NewPasswordController::class, 'store'])
        ->name('password.store');
});

Route::middleware('auth')->group(function () {
    Route::get('verify-email', EmailVerificationPromptController::class)
        ->name('verification.notice');

    Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
        ->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    Route::post('email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('verification.send');

    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');

    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::put('password', [PasswordController::class, 'update'])->name('password.update');

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});
