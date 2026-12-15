<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use NotificationChannels\WebPush\HasPushSubscriptions;

class PushDispositivo extends Model
{
    use HasPushSubscriptions, Notifiable;

    protected $table = 'push_dispositivos';

    protected $fillable = ['endpoint_hash'];
}
