// v1.4.2. Use alongside editor-checks.js in the authorized browser session.
// scope = current question's media region, never the page or the whole game.
function kahootAsset(src) {
  const m = String(src || "").match(/^https:\/\/images-cdn\.kahoot\.it\/([^?#]+)(?:[?#]|$)/i)
  return m ? m[1] : ""
}

async function locateQuestionImage(scope, expectedSrc = "", mediaOnly = false) {
  const named = scope.getByRole("img", {name:/圖片.*(?:做為封面圖片加入|順利加入|加入)你的題目/})
  const candidates = async list => {
    const found = []
    for (const item of await list.all()) {
      if (!await item.isVisible()) continue
      const src = await item.evaluate(e => e.currentSrc || e.src || "")
      if (!expectedSrc || src === expectedSrc ||
          (kahootAsset(src) && kahootAsset(src) === kahootAsset(expectedSrc))) found.push(item)
    }
    if (found.length > 1) throw Error("題圖不唯一，請縮小到當題媒體區")
    return found[0]
  }
  const hit = await candidates(named)
  if (hit) return hit
  if (!mediaOnly) throw Error("標籤未匹配，先確認當題媒體區")
  // Never use a source mismatch as permission to replace an upload.
  const fallback = await candidates(scope.locator("img"))
  if (!fallback) throw Error("題圖未就緒或來源不符")
  if (!expectedSrc) {
    const label = await fallback.evaluate(e => [e.alt,e.getAttribute("aria-label")].join(" "))
    if (/logo|avatar|checkmark|頭像|標誌|勾選/i.test(label)) throw Error("非題圖")
  }
  return fallback
}

// inspect() must re-read page, question, asset and geometry on every attempt.
// clip is in top-level CSS pixels, including any visible iframe offset.
async function captureQuestion(tab, inspect, {timed=false, remaining=()=>0}={}) {
  let identity
  for (let attempt=1; attempt<=2; attempt++) {
    const state = await inspect()
    if (!state.identity || !state.loaded) throw Error("當題或圖片尚未確認")
    if (identity && identity !== state.identity) throw Error("題目或媒體已變更")
    identity = state.identity
    const {x,y,width,height} = state.clip
    if (![x,y,width,height].every(Number.isFinite) || x<0 || y<0 || width<1 || height<1 ||
        state.inView !== true) throw Error("先將完整題圖移入可見範圍")
    if (timed && !(remaining() > 12)) return {status:"deferred",attempts:attempt-1}
    const clip = {x:Math.floor(x), y:Math.floor(y),
      width:Math.ceil(x+width)-Math.floor(x), height:Math.ceil(y+height)-Math.floor(y)}
    try {
      const bytes = await tab.screenshot({clip})
      if (!bytes?.length) throw Error("截圖內容空白")
      return {status:"captured",attempts:attempt,bytes}
    } catch (err) {
      const msg=String(err)
      if (/disconnect|closed|detached|session lost|unreachable|連線中斷/i.test(msg) ||
          !/timeout|timed out|逾時/i.test(msg)) throw err
      if (attempt===2 || timed) return {status:"deferred",attempts:attempt}
    }
  }
}

// Only match the identifier of the authorized work. Never reconnect by title alone.
function workId(url) {
  const match = String(url).match(/^https:\/\/create\.kahoot\.it\/(?:creator|preview|details(?:\/[^/?#]+)?)\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})\/?(?:[?#].*)?$/i)
  return match ? match[1].toLowerCase() : ""
}
async function recoverKahootTab(browser, checkpoint, verify) {
  if (!checkpoint.id || !checkpoint.title || !checkpoint.workspace) throw Error("需先從資料庫核實作品")
  const tabs = (await browser.tabs.list()).filter(t => workId(t.url) === checkpoint.id &&
    (checkpoint.phase === "edit" ? t.url.includes("/creator/") : t.url.includes("/details/")))
  if (tabs.length !== 1) throw Error("原分頁不存在或不唯一，請由資料庫核對")
  const tab = await browser.tabs.get(tabs[0].id)
  const live = await verify(tab)
  const current = await tab.url()
  if (workId(current) !== checkpoint.id || !current.includes(checkpoint.phase === "edit" ? "/creator/" : "/details/") ||
      live.title !== checkpoint.title ||
      live.workspace !== checkpoint.workspace || live.private !== true || !live.planMatches)
    throw Error("作品、工作區、可見度或頁面不符，停止寫入")
  return tab
}

