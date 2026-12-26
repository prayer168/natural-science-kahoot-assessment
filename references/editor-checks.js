// 在已授權的 Playwright 工作階段逐段採用。只使用目前介面可見的題目及標籤。
function secondsFromLabel(label) {
  const m = label.trim().match(/^(?:(\d+)\s*分鐘)?\s*(?:(\d+)\s*秒)?$/)
  if (!m || !(m[1] || m[2])) throw Error("無法辨認時間選項 " + label)
  return Number(m[1] || 0) * 60 + Number(m[2] || 0)
}

// readPage() 重新讀取當前頁與側欄，兩者一致才回傳 {page, question, seconds}。
async function setKahootTime(ui, plan, readPage) {
  const check = async () => {
    const r = await readPage()
    if (r.page !== plan.page || r.question !== plan.question ||
        !Number.isInteger(r.seconds) || r.seconds <= 0) throw Error("頁次、題幹或秒數未確認")
    return r.seconds
  }
  const target = plan.seconds
  const history = [await check()]
  for (let attempt = 0; attempt < 2 && history.at(-1) !== target; attempt++) {
    const timer = ui.getByRole("combobox", {name:/^時間限制/})
    await timer.locator("..").click({timeoutMs:3500})
    const options = ui.getByRole("option")
    await options.first().waitFor({state:"visible",timeoutMs:4000})
    let index
    try {
      const labels = await options.evaluateAll(es => es.map(e => {
        if (e.disabled || e.getAttribute("aria-disabled")==="true") throw Error("時間選單有停用項")
        return e.innerText.trim()
      }))
      const values = labels.map(secondsFromLabel)
      index = values.indexOf(target)
      if (index < 0 || values.lastIndexOf(target) !== index) throw Error("秒數不存在或重複")
    } catch (e) {
      await timer.press("Escape")
      throw e
    }
    await timer.press("Home")
    for (let i=0; i<index; i++) await timer.press("ArrowDown")
    await timer.press("Enter")
    await options.first().waitFor({state:"hidden",timeoutMs:4000})
    history.push(await check())
  }
  if (history.at(-1) !== target) throw Error("秒數不符，停止儲存 " + history.join(" → "))
  return history
}

// radio 可能由 CSS 隱藏。只讀狀態，絕不強制點選。
async function checkOriginalImage(editor) {
  const control = editor.getByRole("radio",{name:"使用沒有顯現效果的原始圖片。",exact:true})
  await control.waitFor({state:"attached",timeoutMs:10000})
  const selected = await control.evaluate(e => e.checked === true || e.getAttribute("aria-checked")==="true")
  if (!selected) throw Error("尚未確認原圖模式")
  return selected
}

// image 必須定位在當前題目的媒體區，不可傳整頁 img 清單。
async function checkRenderedImage(image) {
  await image.waitFor({state:"visible",timeoutMs:8000})
  const info = await image.evaluate(e => ({
    loaded:e.complete, width:e.naturalWidth, height:e.naturalHeight,
    visible:e.getBoundingClientRect().width>0 && e.getBoundingClientRect().height>0
  }))
  if (!info.loaded || !info.visible || !(info.width>0 && info.height>0)) throw Error("題圖尚未完整載入")
  return info
}
