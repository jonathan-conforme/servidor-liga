<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class PinRegistroLigaMail extends Mailable
{
    public function __construct(
        public string $pin,
        public ?string $nombre,
        public int $minutos,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "{$this->pin} es tu código para crear tu liga");
    }

    public function content(): Content
    {
        return new Content(view: 'emails.pin-registro-liga');
    }
}
