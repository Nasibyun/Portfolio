import {useState} from 'react';

// Paired 10-second simulation runs from the Relay project README.
// Tuples store delivered packets, dropped packets and p95 delay in ms.
export const experiments=[
  {route:'Panipat → Tokyo', runs:[[3250,950,157],[4200,0,67]],
    conclusion:'Allowing a longer path with a shorter wait saved 950 packets and cut the 95th-percentile delay by 90 ms.'},
  {route:'Panipat → Bengaluru', runs:[[3347,853,54],[4200,0,31]],
    conclusion:'The queue-aware run delivered all 4,200 packets. Its 95th-percentile delay fell from 54 ms to 31 ms.'},
  {route:'San Francisco → Los Angeles', runs:[[3347,853,53],[3347,853,53]],
    conclusion:'Both policies had the same result. Only the direct link moved the traffic closer to Los Angeles, so the queue-aware policy couldn’t take a detour.'}
];

export default function RelayComparison(){
  const [selected,choose]=useState(0);
  const {runs,conclusion}=experiments[selected];
  return <div className="walkthrough trial">
    <h2>Does a detour help?</h2>
    <p>I ran the same simulated traffic through two routing policies. Each run sent 420 packets a second for 10 seconds. Pick a route to compare the results.</p>
    <div className="picks">{experiments.map(({route},i)=><button key={route} aria-pressed={i===selected} onClick={()=>choose(i)}>{route}</button>)}</div>
    <div className="sample" aria-live="polite" key={selected}>
      {runs.map(([sent,lost,delay],i)=><div className="trial-row" key={i}>
        <h3>{i?'Queue-aware':'Shortest path'}</h3>
        <div className="meter" aria-hidden="true"><span style={{width:100*sent/4200+'%'}}/></div>
        <div className="trial-values"><span>{sent.toLocaleString('en-US')} delivered</span><span>{lost} dropped</span><span>{delay} ms at p95</span></div>
      </div>)}
      <p>{conclusion}</p>
    </div>
  </div>
}
