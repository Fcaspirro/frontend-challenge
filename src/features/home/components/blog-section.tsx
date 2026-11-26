import { announceUnavailable } from '@/lib/coming-soon'

const POSTS = [
  {
    date: '12 de setembro',
    reading: 'Leitura de 6 min',
    title: 'Como funciona a propriedade de NFTs',
    excerpt: 'Aprenda a colecionar, negociar e verificar ativos digitais.',
    image: '/images/nfts/ivory-baron.webp',
  },
  {
    date: '13 de setembro',
    reading: 'Leitura de 2 min',
    title: '10 artistas digitais para acompanhar',
    excerpt: 'Conheça criadores que moldam a cultura digital.',
    image: '/images/nfts/emerald-ape.webp',
  },
  {
    date: '15 de setembro',
    reading: 'Leitura de 3 min',
    title: 'Raridade, atributos e procedência',
    excerpt: 'Entenda raridade, procedência, direitos autorais e utilidade.',
    image: '/images/nfts/sage-nomad.webp',
  },
  {
    date: '15 de setembro',
    reading: 'Leitura de 2 min',
    title: 'Como proteger sua carteira',
    excerpt: 'Proteja sua carteira, seus ativos e sua identidade.',
    image: '/images/nfts/golden-beat.webp',
  },
]

export function BlogSection() {
  return (
    <section aria-labelledby="blog-titulo">
      <header className="text-center">
        <h2 id="blog-titulo" className="text-2xl font-bold">
          Diário da Cunhagem
        </h2>
        <p className="mt-3 text-sm text-tan">Histórias, guias e insights para colecionadores sobre o universo da propriedade digital.</p>
      </header>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {POSTS.map((post) => (
          <li key={post.title}>
            <article className="flex h-full flex-col overflow-hidden rounded-lg bg-card">
              <img src={post.image} alt="" width={268} height={195} loading="lazy" className="h-[195px] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="text-xs text-foreground">
                  {post.date} <span aria-hidden="true">|</span> {post.reading}
                </p>
                <h3 className="text-sm leading-5 font-bold">{post.title}</h3>
                <p className="text-xs leading-4 text-tan">{post.excerpt}</p>
                <button
                  type="button"
                  className="mt-auto self-start text-xs font-bold text-primary hover:underline"
                  onClick={() => announceUnavailable('O Diário da Cunhagem')}
                >
                  Ler mais <span aria-hidden="true">→</span>
                  <span className="sr-only"> sobre {post.title}</span>
                </button>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
