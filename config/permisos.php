<?php

return [
    'modulos' => [
        'categorias'     => ['label' => 'Categorías',     'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'equipos'        => ['label' => 'Equipos',        'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'jugadores'      => ['label' => 'Jugadores',      'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'torneos'        => ['label' => 'Torneos',        'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'inscripciones'  => ['label' => 'Inscripciones',  'acciones' => ['ver' => 'Ver', 'editar' => 'Inscribir/quitar']],
        'jornadas'       => ['label' => 'Jornadas',       'acciones' => ['ver' => 'Ver', 'editar' => 'Editar']],
        'partidos'       => ['label' => 'Partidos',       'acciones' => [
            'ver' => 'Ver', 'editar' => 'Editar fecha/cancha', 'arbitros' => 'Asignar árbitros',
            'fixture' => 'Generar fixture', 'en_vivo' => 'Panel en vivo',
        ]],
        'arbitros'       => ['label' => 'Árbitros',       'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'campeones'      => ['label' => 'Campeones',      'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'noticias'       => ['label' => 'Noticias',       'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'galerias'       => ['label' => 'Galerías',       'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'patrocinadores' => ['label' => 'Patrocinadores', 'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
        'transferencias' => ['label' => 'Transferencias', 'acciones' => ['ver' => 'Ver', 'editar' => 'Crear/editar/eliminar']],
    ],

    'roles' => [
        'Operador' => ['partidos.ver', 'partidos.en_vivo'],
        'Editor'   => ['partidos.ver', 'noticias.ver'],
    ],
];
