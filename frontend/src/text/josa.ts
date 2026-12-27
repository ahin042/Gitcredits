type Josa = '은/는' | '이/가' | '과/와'

// 앞말의 받침에 맞는 조사를 붙인다
export function withJosa(word: string, josa: Josa): string {
  const [closed, open] = josa.split('/')
  return word + (hasFinalConsonant(word) ? closed : open)
}

function hasFinalConsonant(word: string): boolean {
  const letters = word.toLowerCase().replace(/[^\p{L}\p{N}]+$/u, '')
  const last = letters.at(-1) ?? ''
  if (/[가-힣]/.test(last)) {
    return (last.charCodeAt(0) - 0xac00) % 28 > 0
  }
  // 숫자는 한글로 읽은 소리(영, 일, 삼, 육, 칠, 팔)로 본다
  if (/\d/.test(last)) {
    return '013678'.includes(last)
  }
  // 영어는 한글로 옮겨 적었을 때를 어림한다. 앱, 웹, 봇은 받침이 있고 서버, 링크, 클라이언트는 없다
  return /([lmn]|ng|le|[aeiou](pp|ck|[bckpt]))$/.test(letters)
}
