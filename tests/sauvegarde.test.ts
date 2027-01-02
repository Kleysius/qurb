import { describe, expect, it } from 'vitest'
import { etatInitial, type Etat } from '../src/coeur/etat.ts'
import { terminer } from '../src/coeur/progression.ts'
import { repondreRevision } from '../src/coeur/revision.ts'
import { estProtegee, exporter, importer } from '../src/coeur/sauvegarde.ts'

const plein: Etat = repondreRevision(terminer({ ...etatInitial(), prieres: { '2027-01-02': [true, false, true, false, false] } }, 1, '2027-01-02', 1), '112', true, '2027-01-02')
const abime = async (f: (d: any) => void) => { const s = JSON.parse(await exporter(plein)); f(s.donnees); return JSON.stringify(s) }

describe('sauvegarde', () => {
  it('revient à l’identique sans mot de passe', async () => {
    const t = await exporter(plein)
    expect(estProtegee(t)).toBe(false)
    expect(await importer(t)).toEqual(plein)
  })
  it('revient à l’identique avec mot de passe, et le contenu est illisible', async () => {
    const t = await exporter(plein, 'clé éàü 123')
    expect(estProtegee(t)).toBe(true)
    expect(t).not.toContain('2027-01-02')
    expect(await importer(t, 'clé éàü 123')).toEqual(plein)
  })
  it('refuse un mauvais mot de passe, ou son absence', async () => {
    const t = await exporter(plein, 'bon')
    await expect(importer(t, 'mauvais')).rejects.toMatchObject({ code: 'motdepasse' })
    await expect(importer(t)).rejects.toMatchObject({ code: 'motdepasse' })
  })
  it.each(['', '{', 'bonjour', 'null', '[]', '{"a":1}', '{"application":"autre","version":1,"donnees":{}}'])('refuse « %s »', async (t) => {
    await expect(importer(t)).rejects.toMatchObject({ code: 'illisible' })
  })
  it('refuse un fichier tronqué', async () => {
    const t = await exporter(plein)
    await expect(importer(t.slice(0, t.length - 20))).rejects.toMatchObject({ code: 'illisible' })
  })
  it('refuse une version plus récente', async () => {
    await expect(importer(await abime((d) => { d.version = 3 }))).rejects.toMatchObject({ code: 'version' })
  })
  it.each([
    ['date', (d: any) => { d.lecons[1].fait = 'hier' }],
    ['numéro de leçon', (d: any) => { d.lecons.abc = d.lecons[1] }],
    ['prières', (d: any) => { d.prieres['2027-01-02'] = 'oui' }],
    ['palier', (d: any) => { d.revisions['112'].palier = 99 }],
    ['thème', (d: any) => { d.reglages.theme = '<b>' }],
    ['champ absent', (d: any) => { delete d.lecons }],
  ])('refuse un champ abîmé : %s', async (_n, f) => {
    await expect(importer(await abime(f))).rejects.toMatchObject({ code: 'illisible' })
  })
})
