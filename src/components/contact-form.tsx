'use client';
import { useState } from 'react';
export function ContactForm(){const [status,setStatus]=useState<'idle'|'sending'|'sent'|'error'>('idle'),[error,setError]=useState('');
 return status==='sent'?<div className="contact-success" role="status"><h3>Message received.</h3><p>Thanks for reaching out to Lisan Estro.</p><button className="outline-button" onClick={()=>setStatus('idle')}>Send another message</button></div>:<form className="contact-form" onSubmit={async e=>{e.preventDefault();const data=new FormData(e.currentTarget);setStatus('sending');try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(data))});const result=await response.json();if(!response.ok)throw new Error(result.error);setStatus('sent');}catch(err){setError(err instanceof Error?err.message:'Unable to send message');setStatus('error');}}}>
 <label className="field">Your name<input name="name" autoComplete="name" required minLength={2} maxLength={120}/></label>
 <label className="field">Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
 <label className="field">Tell us about your project<textarea name="message" rows={4} required minLength={10} maxLength={5000}/></label>
 <div hidden><input name="website" tabIndex={-1} autoComplete="off"/></div>
 {status==='error'&&<p role="alert">{error}</p>}<button className="solid-button" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send inquiry ↗'}</button>
 </form>;
}
