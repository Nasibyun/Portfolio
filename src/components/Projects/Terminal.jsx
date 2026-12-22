import { useRef, useState } from 'react';
import { Play, Terminal as TerminalIcon } from 'lucide-react';

function evaluate(line, db) {
  const [command, ...args] = line.trim().split(/\s+/);
  const [key, ...values] = args;
  switch (command.toUpperCase()) {
    case 'PING': return 'PONG';
    case 'SET':
      if (!values.length) return 'Usage: SET key value';
      db.set(key, values.join(' '));
      return 'OK';
    case 'GET': return args.length === 1 ? db.get(key) ?? '(nil)' : 'Usage: GET key';
    case 'DEL': return args.length === 1 ? Number(db.delete(key)).toString() : 'Usage: DEL key';
    case 'EXISTS': return args.length === 1 ? Number(db.has(key)).toString() : 'Usage: EXISTS key';
    case 'DBSIZE': return String(db.size);
    case 'HELP': return 'PING · SET key value · GET key · DEL key · EXISTS key · DBSIZE · CLEAR';
    default: return 'Unknown command. Try HELP.';
  }
}

export default function Terminal() {
  const db = useRef(new Map());
  const input = useRef(null);
  const [history, setHistory] = useState([['PING','PONG']]);
  function run(command) {
    if (!command.trim()) return;
    if (command.trim().toUpperCase() === 'CLEAR') setHistory([]);
    else {
      const output = evaluate(command, db.current);
      setHistory(previous => [...previous.slice(-3), [command, output]]);
    }
    input.current.value = '';
    input.current.focus({ preventScroll: true });
  }
  return (
    <div className="terminal">
      <h3><TerminalIcon size={20} /> Try a command</h3>
      <p>Browser simulation of a few MyRedis commands. Keys last until you leave this project.</p>
      <div className="console">
        <div role="log">
          {history.map(([command, output], i) => <div key={i}>&gt; {command}<br /><span>{output}</span></div>)}
        </div>
        <form onSubmit={event => { event.preventDefault(); run(input.current.value); }}>
          &gt; <input aria-label="Database command" autoComplete="off" spellCheck="false" placeholder="Type HELP" ref={input} maxLength={120} />
          <button aria-label="Run command"><Play size={18} /></button>
        </form>
      </div>
      <div className="examples">{['SET name Nasib','GET name','DEL name','HELP'].map(c => <button key={c} onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  );
}
