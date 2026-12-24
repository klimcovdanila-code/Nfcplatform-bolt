import { useRef, useState } from 'react';
import { Nfc, Star, HandCoins, Phone, Globe, RotateCcw } from 'lucide-react';

const qrPattern = [
  '11111110010111111','10000010110100001','10111010100101101','10111010011101101',
  '10111010101101101','10000010101000001','11111110101011111','00000000110100000',
  '11010111100110101','01101000111001010','10110111001110101','00000000101010000',
  '11111110111011111','10000010001010001','10111010111010101','10111010001101101',
  '11111110110111111'
];

function InteractiveNexoCard() {
  const [rotation, setRotation] = useState({ x: -9, y: -22 });
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, y: event.clientY, rx: rotation.x, ry: rotation.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setRotation({
      x: Math.max(-65, Math.min(65, drag.current.rx - (event.clientY - drag.current.y) * 0.45)),
      y: drag.current.ry + (event.clientX - drag.current.x) * 0.55,
    });
  };
  const reset = () => { drag.current = null; setRotation({ x: -9, y: -22 }); };
  const flip = () => { drag.current = null; setRotation(current => ({ ...current, y: current.y + 180 })); };

  return (
    <div className="relative mx-auto w-full max-w-[390px]">
      <div
        className="relative aspect-square cursor-grab select-none active:cursor-grabbing"
        style={{ perspective: '1100px', touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        role="img"
        aria-label="Интерактивная NFC-табличка NEXO. Проведите пальцем или мышью, чтобы рассмотреть обе стороны."
      >
        <div
          className="absolute inset-[3%] transition-transform duration-100 ease-out"
          style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`, transformStyle: 'preserve-3d' }}
        >
          <div className="absolute inset-0 rounded-[26px] border border-white/20 bg-[#090b09] shadow-[0_35px_70px_rgba(0,0,0,.55),inset_0_1px_1px_rgba(255,255,255,.2)]" style={{ transform: 'translateZ(-2px)' }} />
          <div className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/20 bg-[linear-gradient(145deg,#242824_0%,#101310_58%,#080a08_100%)] p-5 shadow-[0_24px_60px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.22)] sm:p-6" style={{ backfaceVisibility: 'hidden', transform: 'translateZ(2px)' }}>
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[.2em] text-[#aaa99a] sm:text-[10px]">
              <span>NFC · DIGITAL EXPERIENCE</span><Nfc size={20} className="text-[#abff84]" />
            </div>
            <div className="mt-5 grid grid-cols-[1fr_.82fr] items-center gap-3">
              <div className="text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-full border border-[#abff84]/80 text-[#abff84] sm:size-[68px]"><Nfc size={34}/></div>
                <p className="mt-2 text-[10px] leading-tight text-[#fffce1] sm:text-xs">Приложите<br/>телефон</p>
              </div>
              <div className="text-center">
                <div className="mx-auto grid aspect-square w-full max-w-[112px] gap-[1px] rounded-md bg-white p-1.5 sm:max-w-[126px]" style={{ gridTemplateColumns: "repeat(17,minmax(0,1fr))" }}>
                  {qrPattern.join('').split('').map((cell, index) => <span key={index} className={cell === '1' ? 'bg-[#111]' : 'bg-white'} />)}
                </div>
                <p className="mt-2 text-[9px] leading-tight text-[#fffce1] sm:text-[10px]">Или отсканируйте QR-код</p>
              </div>
            </div>
            <div className="mt-4 border-t border-white/15 pt-3">
              <p className="mb-3 text-center text-[10px] font-medium uppercase tracking-[.22em] text-[#fffce1] sm:text-xs">Всё нужное здесь</p>
              <div className="grid grid-cols-4 gap-1 text-center text-[8px] text-[#e9e9df] sm:text-[9px]">
                <div className="flex flex-col items-center gap-1"><Star size={16}/><span>Отзывы</span></div>
                <div className="flex flex-col items-center gap-1"><HandCoins size={16}/><span>Чаевые</span></div>
                <div className="flex flex-col items-center gap-1"><Phone size={16}/><span>Контакты</span></div>
                <div className="flex flex-col items-center gap-1"><Globe size={16}/><span>Соцсети</span></div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] tracking-[.12em] text-[#aaa99a] sm:text-[10px]">
              <span className="h-px w-5 bg-[#77786e]"/><span>Спасибо, что вы с нами!</span><span className="h-px w-5 bg-[#77786e]"/>
            </div>
            <span className="absolute bottom-3 right-4 text-[8px] font-semibold tracking-[.2em] text-[#abff84]">NEXO</span>
          </div>
          <div className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/15 bg-[#090a09] shadow-[inset_0_0_45px_rgba(255,255,255,.025)]" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg) translateZ(2px)' }}>
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(0deg,rgba(255,255,255,.045) 0px,rgba(255,255,255,.045) 1px,transparent 1px,transparent 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0px,rgba(255,255,255,.025) 1px,transparent 1px,transparent 4px)' }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[#5b6059]">
              <span className="text-[9px] uppercase tracking-[.28em]">NEXO</span>
              <span className="mt-2 text-[8px] tracking-[.2em]">MATTE BLACK · TEXTURED</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <p className="text-xs text-[#77786e]">Проведите, чтобы повернуть</p>
        <button type="button" onClick={flip} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs text-[#d9d9cc] transition hover:border-[#abff84]/50 hover:text-[#abff84]"><RotateCcw size={13}/> Перевернуть</button>
        <button type="button" onClick={reset} className="rounded-full border border-white/15 px-3 py-2 text-xs text-[#a7a695] transition hover:text-[#fffce1]">Сбросить</button>
      </div>
    </div>
  );
}


export default InteractiveNexoCard;
