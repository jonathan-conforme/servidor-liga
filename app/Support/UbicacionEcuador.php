<?php

namespace App\Support;

/**
 * Provincias y cantones del Ecuador.
 *
 * La fuente única es resources/data/ecuador.json: el formulario del
 * frontend lo importa y el servidor lo usa para validar.
 */
class UbicacionEcuador
{
    /** @var array<string, array<int, string>>|null */
    private static ?array $datos = null;

    /** @return array<string, array<int, string>> */
    public static function todo(): array
    {
        return self::$datos ??= json_decode(
            file_get_contents(resource_path('data/ecuador.json')),
            true,
            flags: JSON_THROW_ON_ERROR
        );
    }

    /** @return array<int, string> */
    public static function provincias(): array
    {
        return array_keys(self::todo());
    }

    /** @return array<int, string> */
    public static function cantones(?string $provincia): array
    {
        return self::todo()[$provincia] ?? [];
    }

    public static function existe(?string $provincia, ?string $canton): bool
    {
        return in_array($canton, self::cantones($provincia), true);
    }
}
