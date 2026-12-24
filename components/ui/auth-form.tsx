'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, LockKeyhole, UserRound, Mail } from 'lucide-react';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [values, setValues] = useState({ identifier: '', username: '', email: '', password: '', acceptedRules: false });
  const register = mode === 'register';
  const update = (key: keyof typeof values, value: string | boolean) => setValues((old) => ({ ...old, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      const response = await fetch(`/api/auth/${register ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(register ? values : { identifier: values.identifier, password: values.password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Something went wrong.');
      setSuccess(register ? 'Your account is ready. Welcome to KOMA.' : 'You are signed in.');
      router.push('/account'); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Request failed.'); }
    finally { setLoading(false); }
  }

  return <div className="auth-layout">
    <div className="auth-story panel"><div><span className="eyebrow"><i/>THE KOMA NETWORK</span><h2>THIS IS<br/><em style={{color:'#b48bff'}}>YOUR PLACE.</em></h2><p>One account. Your profile, your progress, your place in the world.</p></div><span style={{color:'#81758f',fontSize:9,letterSpacing:'.13em',fontWeight:800}}>PLAYER IDENTITY / SECURE ACCESS</span></div>
    <div className="auth-form-panel panel"><h1>{register ? 'Create your account' : 'Welcome back'}</h1><p>{register ? 'Start your KOMA journey with a few details.' : 'Sign in to continue your journey.'}</p>
      <form onSubmit={submit}>
        {register ? <><div className="form-field"><label>MINECRAFT USERNAME</label><div className="search-field"><UserRound size={15}/><input required minLength={3} maxLength={16} value={values.username} onChange={(e) => update('username', e.target.value)} placeholder="Your in-game name" /></div></div><div className="form-field"><label>EMAIL ADDRESS</label><div className="search-field"><Mail size={15}/><input type="email" required value={values.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" /></div></div></> : <div className="form-field"><label>USERNAME OR EMAIL</label><div className="search-field"><UserRound size={15}/><input required value={values.identifier} onChange={(e) => update('identifier', e.target.value)} placeholder="Enter your username or email" /></div></div>}
        <div className="form-field"><label>PASSWORD</label><div className="search-field"><LockKeyhole size={15}/><input type="password" required minLength={register ? 10 : 1} maxLength={128} value={values.password} onChange={(e) => update('password', e.target.value)} placeholder={register ? 'At least 10 characters' : 'Your password'} /></div></div>
        {register && <label style={{display:'flex',alignItems:'flex-start',gap:9,color:'#898294',fontSize:10}}><input type="checkbox" checked={values.acceptedRules} onChange={(e) => update('acceptedRules', e.target.checked)} required style={{accentColor:'#9c5aef',marginTop:2}}/>I agree to the server rules and website terms.</label>}
        {error && <span className="form-error">{error}</span>}{success && <span className="form-success">{success}</span>}
        <button className="button button-primary" disabled={loading} type="submit">{loading ? 'PLEASE WAIT...' : register ? 'CREATE ACCOUNT' : 'SIGN IN'} <ArrowUpRight size={15}/></button>
      </form>
      <div className="auth-form-footer">{register ? <>Already have an account? <Link href="/login">Sign in</Link></> : <>New to KOMA? <Link href="/register">Create an account</Link></>}</div>
    </div>
  </div>;
}
