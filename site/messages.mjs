// 안 될 때 화면에 띄우는 말. 띄우는 곳은 app.js 의 load() 와 notice()
export const week = s => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일 주`; };
export const SAY = {
  loading: '출처: GenRank.com<br>답 읽는 중',
  none: '출처: GenRank.com<br>답 못 읽음',
  // 화면이 숫자 파일을 부를 때
  slow: '4초가 넘었어요. AI 답이 늦게 오고 있어요. 키와 계절은 먼저 볼 수 있어요.',
  error: 'AI 답을 못 불러왔어요. 키와 계절은 그대로 볼 수 있어요.',
  empty: '모아 둔 AI 답이 비어 있어요. 키와 계절은 그대로 볼 수 있어요.',
  again: '다시 부르기',
  // GenRank.com API에서 새 주 답을 못 받았을 때 (api/genrank.mjs 의 problem)
  late: (p, last) => `${{ empty: `${week(p.week)} 답은 아직 안 나왔어요.`, slow: `${week(p.week)} 답을 달라고 했는데 GenRank.com이 늦어요.`, error: `${week(p.week)} 답을 GenRank.com에서 못 받았어요${p.code ? `(오류 ${p.code})` : ''}.` }[p.problem]} ${week(last)}까지의 답이에요.`,
  old: last => `새 주 답을 아직 못 읽었어요. ${week(last)}까지의 답이에요.`,
  fresh: (last, n, n80) => `지난번 뒤로 ${week(last)} 답 ${n}개가 들어왔어요. ${n80 ? `그 가운데 ${n80}개가 80 사이즈를 권해요.` : '80 사이즈를 권한 답은 없어요.'}`,
  nobody: size => `${size}${size % 10 ? '를' : '을'} 권한 AI 답이 없어요`,
  shopwait: 'AI가 꼽은 곳을 읽는 중이에요. 사이즈로는 바로 찾아볼 수 있어요.',
  nofile: '아무것도 안 뜨면 사파리나 크롬으로 열어서 다시 눌러 주세요.',
  strip: '인쇄 창에서 배율을 100%로 두면 실물 길이로 나와요. 프린터가 없으면 PDF로 저장해 두세요. 아무것도 안 뜨면 사파리나 크롬으로 열어서 다시 눌러 주세요.',
  nostrip: '지금 바로 입을 수 있는 옷이라 종이 자는 필요 없어요. 쪽지만 붙여 주세요.',
  toofar: '예정일은 열 달 안까지 볼 수 있어요.',
  mine: d => `월과 일만 썼어요. ${d.getMonth() + 1}월 ${d.getDate()}일에 태어난 아기라면 이래요.`,
  oddtall: '이 나이의 키와 많이 달라요. 키를 다시 확인해 주세요.',
  nosave: '이 브라우저가 저장을 막고 있어요. 이 화면을 닫으면 사라져요.',
  bigger: wear => `이 아기가 ${wear}을 입을 때는 90도 작아요. 95나 100을 보고, 사기 전에 키를 한 번 더 물어보세요.`,
  noshop: 'AI가 꼽은 곳을 못 불러왔어요. 아래에서 사이즈로 바로 찾아보세요.',
};
