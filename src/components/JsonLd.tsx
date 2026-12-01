export function JsonLd() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Crafto AI Marketplace',
    url: 'https://crafto.ai',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://crafto.ai/marketplace?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  )
}