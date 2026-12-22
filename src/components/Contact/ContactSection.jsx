import {useEffect,useRef,useState} from 'react';
import {Copy,Check,Mail,Phone} from 'lucide-react';
import {personal} from '../../data/portfolio';
import {SocialLinks,Lettering,Sticker} from '../Shared';

export default function Contact(){
  const [notice,setNotice]=useState('');
  const timer=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  async function copy(){
    try{await navigator.clipboard.writeText(personal.email);setNotice('Email copied')}
    catch{setNotice('Select the email address to copy it.')}
    clearTimeout(timer.current);
    timer.current=setTimeout(()=>setNotice(''),3000);
  }
  function compose(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const name=data.get('name').trim(),reply=data.get('email').trim(),message=data.get('message').trim();
    const line=data.get('subject')+' — '+name;
    const body=message+'\n\n'+name+'\n'+reply;
    window.location.href='mailto:'+personal.email+'?subject='+encodeURIComponent(line)+'&body='+encodeURIComponent(body);
  }
  return <section className="contact">
    <div className="frame contact-grid">
      <div>
        <h1 aria-label="Let’s talk"><Lettering text="Let’s talk"/></h1>
        <p>Want to talk about a software role, an internship, or something we could build together?</p>
        <div className="contact-links">
          <div>
            <a href={'mailto:'+personal.email}><Mail/>{personal.email}</a>
            <button onClick={copy} aria-label="Copy email address">{notice==='Email copied'?<Check/>:<Copy/>}</button>
          </div>
          <span role="status">{notice}</span>
          <a href={'tel:'+personal.phone.replaceAll(' ','')}><Phone/>{personal.phone}</a>
        </div>
        <SocialLinks labels/>
      </div>
      <div className="compose">
        <Sticker kind="smile"/>
        <div className="browser-bar"><i/><i/><i/><span>New message</span></div>
        <form onSubmit={compose}>
          <label>Your name<input name="name" required autoComplete="name" maxLength={80}/></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={150}/></label>
          <label>Topic<select name="subject">{['Project collaboration','Internship','Software role','Research','Just saying hi'].map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Message<textarea rows={4} name="message" required maxLength={1000}/></label>
          <button className="btn" type="submit">Open email draft</button>
          <small>You can review and send it in your email app.</small>
        </form>
      </div>
    </div>
  </section>
}
