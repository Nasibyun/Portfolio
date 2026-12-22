export function nextRound(previous){
  let target=1+Math.floor(Math.random()*15);
  if(target===previous)target=target%15+1;
  return {target,low:1,high:15,picks:[],message:'Choose a number to start.'};
}

export function guess(round,key){
  const {target,low,high}=round;
  if(round.done||key<low||key>high)return round;
  const picks=[...round.picks,key];
  if(key===target){
    const tries=picks.length;
    return {...round,picks,done:true,won:true,message:`Found ${target} in ${tries} ${tries===1?'guess':'guesses'}!`};
  }
  if(picks.length===4)return {...round,picks,done:true,message:`It was ${target}. Try the middle of the range each time.`};
  const higher=target>key;
  return {...round,picks,low:higher?key+1:low,high:higher?high:key-1,
    message:higher?`Higher than ${key} ↑`:`Lower than ${key} ↓`};
}
