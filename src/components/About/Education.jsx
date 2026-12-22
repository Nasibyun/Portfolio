import {ArrowUpRight} from 'lucide-react';
import {personal} from '../../data/portfolio';

export default function Education(){
  const {institution,degree,graduation}=personal.education;
  return <section className="study-band" id="education" aria-labelledby="education-heading">
    <div className="frame">
      <h2 id="education-heading">Education<span>.</span></h2>
      <img src="/nit-kurukshetra.png" width="309" height="323" alt=""/>
      <div className="study-details">
        <h3><a href="https://nitkkr.ac.in/" target="_blank" rel="noopener noreferrer">
          {institution} <ArrowUpRight size={20} aria-hidden="true"/>
        </a></h3>
        <p>{degree}</p>
      </div>
      <span className="study-dates">{graduation}</span>
    </div>
  </section>
}
