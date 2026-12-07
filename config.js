/* Datos de Supabase. La clave anon es pública: está hecha para ir en la página. */
const SUPABASE_URL = 'https://erztqpnpmxtuercpxywb.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyenRxcG5wbXh0dWVyY3B4eXdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MjY3MTUsImV4cCI6MjExMjIwMjcxNX0.KkCph_JxJpYh3VwV0g3bE5oT6lC6KxkCqBNWOeas5pQ';

/* Canales de una sala: "estado" lo escuchan los celulares, "votos" solo la pantalla.
   Así cada voto no se reenvía a todos los celulares. */
const topic = (sala, tipo) => `caso017-${sala}-${tipo}`;

async function send(canal, event, payload) {
  const r = await fetch(`${SUPABASE_URL}/realtime/v1/api/broadcast`, {
    method: 'POST',
    headers: {apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({messages: [{topic: canal, event, payload}]})
  });
  if (!r.ok) throw new Error('No se pudo enviar: ' + r.status);
}

function listen(canal, event, fn, ready) {
  return supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    .channel(canal)
    .on('broadcast', {event}, m => fn(m.payload))
    .subscribe(status => ready?.(status === 'SUBSCRIBED'));
}
