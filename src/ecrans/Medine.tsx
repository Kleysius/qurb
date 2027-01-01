import { medine } from '../scenes/medine.ts'
import { EcranDuLieu, type Visite } from './Lieu.tsx'

const Dessin = () => (
  <svg className="dessin" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M-200 166h600v500h-600z" fill="#b99f7c" /><path d="M-200 128h600v38h-600z" fill="#c9a983" /><path d="M-200 126h600v3h-600z" fill="#dcc29c" />
    <path d="M48 128l5-12h54l5 12z" fill="#e8dfcd" /><path d="M52 117v-11h56v11z" fill="#0c5336" /><path d="M54 106c0-22 14-32 26-39 12 7 26 17 26 39z" fill="#12694a" />
    <path d="M66 105c0-19 7-29 14-37M80 105V68M94 105c0-19-7-29-14-37" fill="none" stroke="#0c5336" strokeWidth="1" /><path d="M79.3 67V54h1.4v13z" fill="#e0ad4a" /><circle cx="80" cy="63" r="2" fill="#e0ad4a" />
    <path d="M133 128V74h18v54z" fill="#dcc6a0" /><path d="M129 76l3-7h20l3 7z" fill="#ead8b6" /><path d="M135.5 69V46h13v23z" fill="#dcc6a0" /><path d="M132.5 47l3-5h13l3 5z" fill="#ead8b6" /><path d="M137 42V29h10v13z" fill="#dcc6a0" /><path d="M134.5 30l2.5-4h10l2.5 4z" fill="#ead8b6" /><path d="M138 26c0-7 2-11 4-14 2 3 4 7 4 14z" fill="#e6d2ae" /><path d="M141.4 13V4h1.200v9z" fill="#e0ad4a" />
    <path d="M6 166v-15a7 7 0 0 1 14 0v15zM30 166v-15a7 7 0 0 1 14 0v15zM54 166v-15a7 7 0 0 1 14 0v15zM78 166v-15a7 7 0 0 1 14 0v15zM102 166v-15a7 7 0 0 1 14 0v15zM126 166v-15a7 7 0 0 1 14 0v15zM150 166v-15a7 7 0 0 1 14 0v15zM174 166v-15a7 7 0 0 1 14 0v15z" fill="#4a3320" />
  </svg>
)

export const MEDINE: Visite = {
  creer: medine,
  description: 'La mosquée du Prophète à Médine, en trois dimensions, vue de la place : le Dôme vert, le minaret voisin à trois balcons, une façade à arcades et de grands parasols ouverts.',
  bouton: 'Approcher le Dôme vert',
  geste: "Glisse pour changer d'angle.",
  note: 'Évocation, pas un relevé exact.',
  dessin: <Dessin />,
}

export const Medine = () => <EcranDuLieu nom="La mosquée du Prophète ﷺ" de={MEDINE} />
