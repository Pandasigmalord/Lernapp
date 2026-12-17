import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import Ember from './Ember'
import Simulation from './Simulation'
import './base.css'
function App(){
 const [load,set]=useState(Number(localStorage.getItem('capacity')??85))
 return <main><a href="#">Lernapp</a><section className="hero"><div><small>BGP · Lernfeld 6</small><h1>Ablauforganisation</h1><p>Plane deinen ersten Wartungstag bei DataSol.</p><a className="primary" href="#plan">Zum Planspiel →</a></div><Ember size={124}/></section><div id="plan"><Simulation load={load} set={n=>{set(n);localStorage.setItem('capacity',String(n))}}/></div><p>Gastmodus · Die Auslastung bleibt in diesem Browser gespeichert.</p></main>
}
createRoot(document.getElementById('root')!).render(<App/>)
