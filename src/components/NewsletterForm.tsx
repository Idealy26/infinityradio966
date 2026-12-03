import { useState } from 'react';
import type { FormEvent } from 'react';
import { errorMessage, publicApi } from '../lib/api';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [state, setState] = useState<{ kind: 'idle' | 'busy' | 'ok' | 'err'; msg?: string }>({ kind: 'idle' });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState({ kind: 'busy' });
    try {
      await publicApi.subscribe(email.trim(), trap);
      setEmail('');
      setState({ kind: 'ok', msg: 'Merci ! Votre inscription est enregistrée.' });
    } catch (err) {
      setState({ kind: 'err', msg: errorMessage(err, 'Inscription impossible pour le moment') });
    }
  };

  return (
    <form onSubmit={submit} style={{ maxWidth: 440, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <label htmlFor="newsletter-email" className="sr-only">
          Adresse email
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="votre@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input input-pill"
          style={{ flex: 1, minWidth: 200 }}
        />
        {/* Champ piège pour les robots, invisible pour les humains */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
          aria-hidden="true"
          style={{ position: 'absolute', left: -9999, width: 1, height: 1 }}
        />
        <button type="submit" className="btn-primary" disabled={state.kind === 'busy'}>
          {state.kind === 'busy' ? 'Envoi…' : "S'abonner"}
        </button>
      </div>
      {state.msg && (
        <p className={`form-feedback ${state.kind === 'ok' ? 'ok' : 'err'}`} role="status" style={{ marginTop: 12 }}>
          {state.msg}
        </p>
      )}
    </form>
  );
}
