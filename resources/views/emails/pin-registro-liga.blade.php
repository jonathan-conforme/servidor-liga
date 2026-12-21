<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:24px;background:#eef3f0;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="max-width:440px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;">
        <div style="background:#0f9d6b;padding:28px 24px;text-align:center;color:#ffffff;">
            <div style="font-size:30px;">⚽</div>
            <div style="font-size:22px;font-weight:800;margin-top:6px;">Liga Manager</div>
        </div>
        <div style="padding:28px 24px;text-align:center;">
            <p style="margin:0 0 6px;font-size:16px;">{{ $nombre ? 'Hola, '.$nombre : 'Hola' }}</p>
            <p style="margin:0 0 22px;font-size:14px;color:#475569;">
                Usa este código para terminar de crear tu liga:
            </p>
            <div style="display:inline-block;padding:14px 26px;border-radius:14px;background:#f1f5f9;font-size:34px;font-weight:800;letter-spacing:10px;">
                {{ $pin }}
            </div>
            <p style="margin:22px 0 0;font-size:13px;color:#64748b;">
                Vence en {{ $minutos }} minutos. Si no fuiste tú, ignora este correo.
            </p>
        </div>
    </div>
</body>
</html>
