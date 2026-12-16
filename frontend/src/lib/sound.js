// Pitido de error sin ficheros de audio: avisa al cajero aunque no mire la pantalla.
let ctx

export function beepError() {
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.value = 220
    gain.gain.value = 0.08
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.25)
  } catch {
    // Sin audio disponible: el aviso visual basta.
  }
}
