import { kaaba } from '../scenes/kaaba.ts'
import { EcranDuLieu, type Visite } from './Lieu.tsx'

const Dessin = () => (
  <svg className="dessin" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M-200 150h600v500h-600z" fill="#d9c9a6" /><path d="M48 58l44 14v98l-44-16z" fill="#0b0d0c" /><path d="M92 72l66-12v92l-66 18z" fill="#141715" />
    <path d="M48 76l44 15v9L48 85zM92 91l66-13v9l-66 13z" fill="#d8a33f" /><path d="M108 116l16-3v34l-16 4z" fill="#e0ad4a" /><circle cx="92" cy="152" r="4" fill="#cfd3d2" />
  </svg>
)

export const KAABA: Visite = {
  creer: kaaba,
  description: "La Kaaba en trois dimensions : un cube drapé de noir, un bandeau et une porte dorés, la Pierre noire sertie d'argent à l'angle.",
  bouton: 'Approcher la Pierre noire',
  geste: 'Glisse pour tourner autour.',
  note: "Évocation, pas un relevé exact. Les broderies n'imitent aucune écriture.",
  dessin: <Dessin />,
}

export const Kaaba = () => <EcranDuLieu nom="La Kaaba" de={KAABA} />
