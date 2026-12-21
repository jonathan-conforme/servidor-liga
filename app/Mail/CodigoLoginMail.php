<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class CodigoLoginMail extends Mailable
{
    public function __construct(
        public string $codigo,
        public string $nombre,
        public int $minutos,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "{$this->codigo} es tu código para entrar a Liga Manager");
    }

    public function content(): Content
    {
        return new Content(view: 'emails.codigo-login');
    }
}
