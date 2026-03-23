import { useEffect } from 'react'

export function Seo({ title, description, jsonLd }: { title: string; description: string; jsonLd?: object }) {
  useEffect(() => {
    document.title = `${title} | Neusinha Modas`
    const meta = document.querySelector('meta[name="description"]') ?? document.createElement('meta')
    meta.setAttribute('name', 'description')
    meta.setAttribute('content', description)
    if (!meta.parentElement) document.head.appendChild(meta)

    const scriptId = 'jsonld-product'
    const prev = document.getElementById(scriptId)
    if (prev) prev.remove()
    if (jsonLd) {
      const script = document.createElement('script')
      script.id = scriptId
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      document.head.appendChild(script)
    }
  }, [title, description, jsonLd])

  return null
}
