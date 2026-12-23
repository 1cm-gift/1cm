// 아기 수첩. 적어 둔 아기는 이 휴대폰에만 남고, 다음에 열면 그 아기부터 보여 준다
export const shelf = {
  // 손상된 값은 버린다
  read() { try { const day = /^\d{4}-\d\d-\d\d$/, l = JSON.parse(localStorage['1cm.babies']); return Array.isArray(l) ? l.filter(b => b && typeof b.n === 'string' && day.test(b.b) && day.test(b.at) && b.h > 0) : []; } catch { return []; } },
  write(list) { try { localStorage['1cm.babies'] = JSON.stringify(list); return true; } catch { return false; } },
};
// 옷을 선물하는 날. 백일은 태어난 날을 하루로 쳐서 100일째
export const giftDays = b => [['백일', new Date(b.getFullYear(), b.getMonth(), b.getDate() + 99)], ['첫돌', new Date(b.getFullYear() + 1, b.getMonth(), b.getDate())], ['두 돌', new Date(b.getFullYear() + 2, b.getMonth(), b.getDate())]].map(([name, date]) => ({ name, date }));
export const nextGift = (b, now) => giftDays(b).find(g => g.date >= now);
export const until = (d, now) => { const n = Math.round((d - now) / 864e5); return n ? `${n}일 뒤예요` : '오늘이에요'; };
// 달력 파일 규격(RFC 5545)대로 한 줄이 75바이트를 넘으면 접는다
const fold = l => { let out = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
// 달력 파일. alarm 은 그날 0시를 기준으로 언제 알릴지(PT9H 는 그날 아침 9시, -P6DT15H 는 일주일 전 아침 9시)
export function ics(events) {
  const z = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join(''), t = s => s.replace(/[\\;,]/g, '\\$&').replace(/\s+/g, ' ');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//1cm//KO', ...events.flatMap(e => ['BEGIN:VEVENT', `UID:${e.id}@1cm`, `DTSTAMP:${z(new Date())}T000000Z`,
    `DTSTART;VALUE=DATE:${z(e.date)}`, `DTEND;VALUE=DATE:${z(new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate() + 1))}`, `SUMMARY:${t(e.title)}`, `DESCRIPTION:${t(e.note)}`, ...(e.url ? [`URL:${e.url}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${t(e.title)}`, `TRIGGER:${e.alarm}`, 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
