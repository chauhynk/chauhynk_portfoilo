// Temporary gallery images. Dates refer to the source file revision.
const images = import.meta.glob<string>('./references/*.webp', {
  eager: true, query: '?inline', import: 'default',
})

export const disciplines = ['Identity', 'Editorial', 'Digital', 'Research'] as const
export type Discipline = typeof disciplines[number]

function reference(file: string, discipline: Discipline, title: string, projectDate: string, author: string, source: string) {
  return {
    image: images[`./references/${file}.webp`],
    discipline,
    title,
    projectDate,
    author,
    source,
  }
}

export const references = [
  reference('archive-city', 'Editorial', 'The Archive — City', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/work/archive-paper/01.jpg'),
  reference('huong-tich', 'Identity', 'Hương Tích', '2026-12-13', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/a0d7d8ca2433188cbefd403255e8f42a21b53005/assets/huong-tich/system-cover.webp'),
  reference('finplace', 'Digital', 'Finplace', '2026-03-04', 'Raccoon4eg',
    'https://github.com/Raccoon4eg-maker/Raccoon4eg/blob/e68ea45a1a39867c6e72d9a72cc99f90893e6889/FINplace%20blue.png'),
  reference('perspective', 'Research', 'Perspective', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/archive/perspective.jpg'),
  reference('loi-dinh', 'Identity', 'Lôi Đình', '2026-09-17', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/b9b8edebd437c2cc9a20fc933b6e3c56358b127b/assets/loi-dinh-02.webp'),
  reference('recursive', 'Research', 'Recursive — Casual', '2020-07-16', 'Arrow Type',
    'https://github.com/arrowtype/recursive/blob/c402dcf65def61980e30e364445262ae78baad28/specimens/05-arrowtype-recursive-R-casual-300_1000.jpg'),
  reference('phantom', 'Editorial', 'F-4 Phantom', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/work/f4-phantom/03.jpg'),
  reference('aura', 'Identity', 'Aura', '2026-09-17', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/b9b8edebd437c2cc9a20fc933b6e3c56358b127b/assets/aura-10.webp'),
  reference('sturevodka', 'Identity', 'Sturevodka', '2026-09-22', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/3a1d795457ab7637cf6213c5caa5c2e8502d15f4/img/work/sturevodka/cover.jpg'),
  reference('commissioner', 'Research', 'Commissioner', '2025-04-11', 'Commissioner',
    'https://github.com/googlefonts/commissioner/blob/5b43f6578d0213188a3b711c240ef544ed457091/documentation/proofs/Commissioner-Promo-5.png'),
  reference('vi-som', 'Identity', 'Vị Sớm', '2026-09-17', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/b9b8edebd437c2cc9a20fc933b6e3c56358b127b/assets/vi-som-12-13.webp'),
  reference('japan', 'Editorial', 'F-4 Phantom — Japan', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/work/f4-phantom/02.jpg'),
  reference('stay-cute', 'Digital', 'Stay Cute', '2026-03-04', 'Raccoon4eg',
    'https://github.com/Raccoon4eg-maker/Raccoon4eg/blob/8ad994fdaf46ad7e5dad2e8c8f40df5cd4fc1f7d/STAY%20CUTE.png'),
  reference('purpose', 'Digital', 'Purpose', '2025-11-25', 'Niten Rai',
    'https://github.com/tongbadaju/niten.design/blob/45c3fd60368789859a886460c71bca796b3b643a/public/works/gallery/vertical-6.avif'),
  reference('peaky', 'Identity', 'Peaky', '2026-12-12', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/e0f042c8a622d7fefee25260c923bb588cb6aa23/assets/peaky-cover.webp'),
  reference('love-spirit', 'Identity', 'Love Spirit', '2026-09-22', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/66a101cd447f4794cd11959998f67cc8708b047f/img/work/love-spirit/07.jpg'),
  reference('designspace', 'Research', 'Recursive — Designspace', '2020-07-16', 'Arrow Type',
    'https://github.com/arrowtype/recursive/blob/0c279a20f81a09c3c7ba55947a9d994e9126172a/specimens/00-arrowtype-recursive-designspace-cubes.png'),
  reference('ritual-noise', 'Editorial', 'Ritual Noise', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/archive/ritual-noise-album-cover.jpg'),
  reference('landscape', 'Research', 'Hương Tích — Landscape', '2026-12-13', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/a0d7d8ca2433188cbefd403255e8f42a21b53005/assets/huong-tich/texture_after-cover.webp'),
  reference('tshirt', 'Research', 'Japan', '2026-09-21', 'Linnéa Svärd Martin',
    'https://github.com/linnea-svard/linnea-svard.github.io/blob/9db9a24a33d0feb6e20b6e980378946f1eb23103/img/archive/japan-v2-t-shirt-mockup-2.jpg'),
  reference('portrait', 'Digital', 'Portrait Study', '2026-02-19', 'Raccoon4eg',
    'https://github.com/Raccoon4eg-maker/Raccoon4eg/blob/00203e13a97170d80255c74dd2d8f6468b8647b9/111.png'),
  reference('editorial', 'Editorial', 'Aura — Editorial', '2026-09-17', 'Bùi Thành Trung',
    'https://github.com/kyeto221-prog/thanhtrungportfolio/blob/b9b8edebd437c2cc9a20fc933b6e3c56358b127b/assets/aura-12.webp'),
  reference('specimen', 'Editorial', 'Commissioner — Specimen', '2025-04-11', 'Commissioner',
    'https://github.com/googlefonts/commissioner/blob/5b43f6578d0213188a3b711c240ef544ed457091/documentation/proofs/Commissioner-Promo-1.png'),
  reference('stand-tall', 'Digital', 'Stand Tall', '2025-11-25', 'Niten Rai',
    'https://github.com/tongbadaju/niten.design/blob/45c3fd60368789859a886460c71bca796b3b643a/public/works/gallery/vertical-7.avif'),
]
