import { useState, type FormEvent } from 'react'
import { announceUnavailable } from '@/lib/coming-soon'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function NewsletterForm() {
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '')

    if (!EMAIL_PATTERN.test(email)) {
      setError('Digite um e-mail válido.')
      return
    }

    setError(null)
    announceUnavailable('A inscrição na newsletter')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="flex h-8">
        <label htmlFor="newsletter-email" className="sr-only">
          Seu e-mail
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="digite seu e-mail..."
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'newsletter-error' : undefined}
          className="min-w-0 flex-1 rounded-l-md bg-accent px-2.5 text-xs text-foreground placeholder:text-muted-foreground"
        />
        <button type="submit" className="rounded-r-md bg-primary px-3 text-sm font-bold text-primary-foreground hover:bg-highlight">
          Enviar
        </button>
      </div>
      {error ? (
        <p id="newsletter-error" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  )
}
