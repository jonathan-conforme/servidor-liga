<?php

/*
| Super Admin inicial (lo crea `php artisan db:seed`).
|
| En producción SUPERADMIN_EMAIL y SUPERADMIN_PASSWORD son obligatorias: si faltan, el seeder
| no crea ningún usuario. Solo en local o testing, si faltan, se usan datos de prueba.
*/
return [
    'nombre' => env('SUPERADMIN_NOMBRE', 'Super Administrador'),
    'email' => env('SUPERADMIN_EMAIL'),
    'cedula' => env('SUPERADMIN_CEDULA'),
    'password' => env('SUPERADMIN_PASSWORD'),

    /** Largo mínimo de la contraseña fuera de local/testing. */
    'password_minimo' => 12,
];
