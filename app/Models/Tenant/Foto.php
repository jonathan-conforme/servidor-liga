<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Foto extends Model
{
    use HasFactory;

    protected $table = 'fotos';

    protected $fillable = [
        'galeria_id',
        'imagen',
        'caption',
    ];

    public function galeria(): BelongsTo
    {
        return $this->belongsTo(Galeria::class, 'galeria_id');
    }
}
