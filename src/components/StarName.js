import React from 'react';

// Birinci limanı geçen kaptanın adı gökkuşağı gibi renk değiştirir. Üç renk katmanı sırayla belirip kaybolur: yalnızca saydamlık değişir,
// yazı yeniden boyanmaz, telefonu yormaz.
const HUES = ['#ff8080', '#ffb84d', '#ffe964', '#74f096', '#58cfff', '#ab91ff', '#ff86d8'];
const rainbow = (shift) => `linear-gradient(100deg, ${[...HUES, HUES[0]].map((_, i) => HUES[(i + shift) % HUES.length]).join(', ')})`;
export const NAME_CSS = `
.sr-ad { position: relative; display: inline-block; max-width: 100%; vertical-align: bottom } .sr-ad, .sr-ad::before, .sr-ad::after { background-image: ${rainbow(0)}; background-clip: text; -webkit-background-clip: text; color: transparent; -webkit-text-fill-color: transparent }
.sr-ad::before, .sr-ad::after { content: attr(data-ad); content: attr(data-ad) / ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; overflow: inherit; text-overflow: inherit; white-space: inherit; will-change: opacity; animation: sr-orta 6s linear infinite }
.sr-ad::before { background-image: ${rainbow(5)} } .sr-ad::after { background-image: ${rainbow(3)}; animation-name: sr-son }
@keyframes sr-orta { 0% { opacity: 0 } 33%, 66% { opacity: 1 } 66.01%, 100% { opacity: 0 } }
@keyframes sr-son { 0%, 33% { opacity: 0 } 66% { opacity: 1 } 100% { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .sr-ad::before, .sr-ad::after { animation: none; opacity: 0 } }
`;
// children düz yazı olmalı: renk katmanları aynı yazıyı üst üste gösterir
export default function StarName({ stars, className = '', style, children }) {
  const text = [].concat(children).join('');
  return stars > 0 ? <span className={`sr-ad ${className}`} style={style} data-ad={text}>{text}</span> : <span className={className} style={style}>{text}</span>;
}
