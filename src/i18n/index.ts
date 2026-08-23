import type { Phase, PatternId } from '../breathing/patterns';

export type Locale = 'es' | 'en';

type PatternCopy = { name: string; description: string };

export type Dictionary = {
  appName: string;
  begin: string;
  pause: string;
  resume: string;
  paused: string;
  end: string;
  home: string;
  again: string;
  done: string;
  sessionComplete: string;
  nicelyDone: string;
  minutesWord: string;
  pattern: string;
  breaths: string;
  streak: string;
  days: string;
  cycle: string;
  left: string;
  soundOn: string;
  soundOff: string;
  close: string;
  fallbackHint: string;
  reminderOn: string;
  reminderOff: string;
  options: string;
  language: string;
  sound: string;
  reminder: string;
  removeGreeting: string;
  getReady: string;
  nameAsk: string;
  nameHint: string;
  namePlaceholder: string;
  continue: string;
  yourName: string;
  phrases: string[];
  helloLine: (name: string) => string;
  phases: Record<Phase, string>;
  patterns: Record<PatternId, PatternCopy>;
};

const en: Dictionary = {
  appName: 'Aire',
  begin: 'Begin',
  pause: 'Pause',
  resume: 'Resume',
  paused: 'Paused',
  end: 'End',
  home: 'Home',
  again: 'Again',
  done: 'Done',
  sessionComplete: 'Session complete',
  nicelyDone: 'Nicely done.',
  minutesWord: 'minutes',
  pattern: 'Pattern',
  breaths: 'Breaths',
  streak: 'Streak',
  days: 'days',
  cycle: 'Cycle',
  left: 'left',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  close: 'Close',
  fallbackHint: 'Chrome can’t place Aire on this page. Breathe here instead.',
  reminderOn: 'Reminder every 2h · on',
  reminderOff: 'Reminder every 2h · off',
  options: 'Options',
  language: 'Language',
  sound: 'Sound',
  reminder: 'Reminder every 2 hours',
  removeGreeting: 'Remove greeting',
  getReady: 'Get ready',
  nameAsk: 'What should we call you?',
  nameHint: 'Aire will greet you by name each time you open it.',
  namePlaceholder: 'Your name',
  continue: 'Continue',
  yourName: 'Name',
  phrases: [
    'Give your mind some air.',
    'Give your brain a break.',
    'Let the day wait a minute.',
    'A little air before you go on.',
    'Come up for air.',
    'Step out of the noise.',
    'Your mind can rest here.',
    'Borrow a few quiet minutes.',
    'Make a little space inside.',
    'Pause the rush. Keep the breath.',
    'This is a small open window.',
    'Unclench. The work can wait.',
    'A breath is already a break.',
    'Leave a little room to think.',
    'Soften, then continue.',
  ],
  helloLine: (name) => `Hello ${name},`,
  phases: {
    Inhale: 'Inhale',
    Hold: 'Hold',
    Exhale: 'Exhale',
    Sip: 'Sip',
  },
  patterns: {
    calm: { name: 'Calm', description: 'Longer exhale to settle the nerves' },
    box: { name: 'Box', description: 'Even counts to steady your focus' },
    unwind: { name: 'Unwind', description: 'For winding down before sleep' },
  },
};

const es: Dictionary = {
  appName: 'Aire',
  begin: 'Empezar',
  pause: 'Pausa',
  resume: 'Seguir',
  paused: 'En pausa',
  end: 'Terminar',
  home: 'Inicio',
  again: 'Otra vez',
  done: 'Listo',
  sessionComplete: 'Sesión completa',
  nicelyDone: 'Muy bien.',
  minutesWord: 'minutos',
  pattern: 'Técnica',
  breaths: 'Ciclos',
  streak: 'Racha',
  days: 'días',
  cycle: 'Ciclo',
  left: 'restante',
  soundOn: 'Sonido activado',
  soundOff: 'Sonido apagado',
  close: 'Cerrar',
  fallbackHint: 'Chrome no puede poner Aire sobre esta página. Respirá acá.',
  reminderOn: 'Recordatorio cada 2h · sí',
  reminderOff: 'Recordatorio cada 2h · no',
  options: 'Opciones',
  language: 'Idioma',
  sound: 'Sonido',
  reminder: 'Recordatorio cada 2 horas',
  removeGreeting: 'Quitar saludo',
  getReady: 'Preparáte',
  nameAsk: '¿Cómo te decimos?',
  nameHint: 'Aire te va a saludar por tu nombre cada vez que lo abras.',
  namePlaceholder: 'Tu nombre',
  continue: 'Seguir',
  yourName: 'Nombre',
  phrases: [
    'Dale un poco de aire a la mente.',
    'Dale un respiro al cerebro.',
    'Que el día espere un minuto.',
    'Un poco de aire antes de seguir.',
    'Salí a tomar aire.',
    'Salí un rato del ruido.',
    'Acá la mente puede parar.',
    'Pedí prestados unos minutos quietos.',
    'Hacé un poco de espacio adentro.',
    'Pausá la apurada. Quedate en el aire.',
    'Esto es una ventana chica.',
    'Soltá. El trabajo espera.',
    'Un respiro ya es un descanso.',
    'Dejá un poco de lugar para pensar.',
    'Aflojá, y después seguís.',
  ],
  helloLine: (name) => `Hola ${name},`,
  phases: {
    Inhale: 'Inhalar',
    Hold: 'Sostener',
    Exhale: 'Exhalar',
    Sip: 'Sorbo',
  },
  patterns: {
    calm: { name: 'Calm', description: 'Exhalá más largo para bajar revoluciones' },
    box: { name: 'Box', description: 'Tiempos iguales para afinar el foco' },
    unwind: { name: 'Unwind', description: 'Para soltar y preparar el sueño' },
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, es };

export function detectLocale(): Locale {
  const lang = navigator.language.toLowerCase();
  return lang.startsWith('es') ? 'es' : 'en';
}

let lastPhrase = -1;

export function pickPhraseIndex(locale: Locale): number {
  const n = dictionaries[locale].phrases.length;
  let i = Math.floor(Math.random() * n);
  if (n > 1 && i === lastPhrase) i = (i + 1) % n;
  lastPhrase = i;
  return i;
}
