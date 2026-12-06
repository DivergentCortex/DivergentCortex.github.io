import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'
import { verifyFoundationVisuals } from './foundationVisual.checks.mjs'
import { verifyLayoutScalability } from './layoutScalability.checks.mjs'
import { verifyPortalControls } from './portalControls.checks.mjs'

const [debug, origin, evidence, axeFile, reference, scope = 'all'] = process.argv.slice(2)
logger.init_log(paths.joinPath(evidence, 'logs', 'test.cinematic.browser.log'))
const pending = new Map()
const events = []
let sequence = 0
let target
let socket
let operation = 'create target'
const receive = ({ data }) => {
  const message = JSON.parse(data)
  if (!message.id) { events.push(message); return }
  const waiter = pending.get(message.id)
  if (!waiter) return
  clearTimeout(waiter.timer)
  pending.delete(message.id)
  if (message.error) waiter.reject(new Error(JSON.stringify(message.error)))
  else waiter.resolve(message.result)
}
const command = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence
  const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)) }, 15000)
  pending.set(id, { resolve, reject, timer })
  socket.send(JSON.stringify({ id, method, params }))
})
const evaluate = async expression => {
  const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
  return result.result.value
}
const waitUntil = async expression => {
  const deadline = performance.now() + 15000
  while (performance.now() < deadline) {
    if (await evaluate('Boolean(' + expression + ')')) return
    await new Promise(resolve => setTimeout(resolve, 25))
  }
  throw new Error('DOM deadline: ' + expression)
}
const capture = async name => {
  const result = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  writeFileSync(paths.joinPath(evidence, name + '.png'), Buffer.from(result.data, 'base64'))
  writeFileSync(paths.joinPath(evidence, name + '.html'), await evaluate('document.documentElement.outerHTML'))
  logger.log('Cinematic capture verified: name=' + name + ', evidence=' + evidence, 'verbose')
}
const key = async name => {
  const code = { Enter: 13, Escape: 27, Tab: 9 }[name]
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name, windowsVirtualKeyCode: code,
    ...(name === 'Enter' ? { text: '\r' } : {}) })
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: code })
}
const audit = []
logger.log('Cinematic browser requested: origin=' + origin + ', evidence=' + evidence, 'info')
try {
  const response = await fetch(debug + '/json/new?about:blank', { method: 'PUT' })
  assert.ok(response.ok, 'Browser target refused: ' + response.status)
  target = await response.json()
  socket = new WebSocket(target.webSocketDebuggerUrl)
  socket.addEventListener('message', receive)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  await command('Page.enable')
  await command('Runtime.enable')
  await command('Network.enable')
  await command('Log.enable')
  await command('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.visualMetrics = {lcp:0, cls:0, interactions:[]};
    new PerformanceObserver(list => { for(const entry of list.getEntries()) window.visualMetrics.lcp=entry.startTime; }).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list => { for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.visualMetrics.cls+=entry.value; }).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(list => { for(const entry of list.getEntries()) if(entry.interactionId) window.visualMetrics.interactions.push(entry.duration); }).observe({type:'event',buffered:true,durationThreshold:16});
  ` })
  if (scope !== 'portal') {
  operation = 'inspect Flight Deck'
  await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await command('Page.navigate', { url: 'http://127.0.0.1:4444' })
  await new Promise(resolve => setTimeout(resolve, 1200))
  await capture('flight-deck')
  writeFileSync(paths.joinPath(evidence, 'flight-deck.txt'), await evaluate('document.body.innerText'))
  operation = 'render example'
  for (const width of [375, 768, 1024, 1440]) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
    await command('Page.navigate', { url: origin + '/examples/charts' })
    await waitUntil("[...document.querySelectorAll('.cortex-chart')].filter(host=>host.querySelector('canvas')).length === 5")
    await new Promise(resolve => setTimeout(resolve, 800))
    assert.equal(await evaluate("document.querySelector('[data-state=error]') !== null"), false)
    const height = await evaluate("document.querySelector('main').scrollHeight + document.querySelector('main').getBoundingClientRect().top + 40")
    await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    await new Promise(resolve => setTimeout(resolve, 200))
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
    const surfaces = await evaluate("[...document.querySelectorAll('.cortex-workspace__section:not(.cortex-workspace__section--contained)')].map(node=>getComputedStyle(node).backgroundColor)")
    assert.ok(surfaces.every(value => value === 'rgba(0, 0, 0, 0)'))
    operation = 'verify direct streamgraph band labels at ' + width
    const chartLibrary = events.findLast(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
    assert.ok(chartLibrary, 'ECharts module must be present for direct-label verification')
    const bandLabels = await evaluate(`(async () => {
      const {getInstanceByDom}=await import(${JSON.stringify(chartLibrary)});
      const host=document.querySelector('section[aria-label="Token flow by model"] .cortex-chart');
      const series=getInstanceByDom(host).getModel().getSeriesByIndex(0);
      return series.getLayerSeries().map((layer,index)=>{
        const text=series.getData().getItemGraphicEl(index)?.getTextContent();
        const bounds=text?.getBoundingRect().clone();
        if(bounds) bounds.applyTransform(text.getComputedTransform());
        return {name:layer.name,text:text?.style.text,visible:Boolean(text && !text.ignore && !text.invisible),
          contained:Boolean(bounds && bounds.x>=0 && bounds.y>=0 && bounds.x+bounds.width<=host.clientWidth && bounds.y+bounds.height<=host.clientHeight)};
      });
    })()`)
    assert.ok(bandLabels.length > 0 && bandLabels.every(label => label.visible && label.contained && label.text === label.name), JSON.stringify(bandLabels))
    writeFileSync(paths.joinPath(evidence, 'band-labels-' + width + '.json'), JSON.stringify(bandLabels, null, 2))
    await capture('resting-' + width)
    let interactionMetrics
    if (width === 375 || width === 1440) {
      operation = 'exercise example states at ' + width
      await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
      await evaluate("document.querySelector('section[aria-label=\"Cost by provider\"]').scrollIntoView({block:'center'})")
      await new Promise(resolve => setTimeout(resolve, 200))
      const library = events.findLast(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
      assert.ok(library, 'ECharts module must be present on the wire')
      const coordinate = await evaluate(`(async () => {
        const {getInstanceByDom}=await import(${JSON.stringify(library)});
        const host=document.querySelector('section[aria-label="Cost by provider"] .cortex-chart');
        while(!getInstanceByDom(host).getZr().animation.isFinished()) await new Promise(resolve=>setTimeout(resolve,16));
        const rect=host.getBoundingClientRect();
        const symbol=getInstanceByDom(host).getModel().getSeriesByIndex(0).getData().getItemGraphicEl(2);
        const bounds=symbol.getBoundingRect().clone();
        bounds.applyTransform(symbol.getComputedTransform());
        const point=[bounds.x+bounds.width/2,bounds.y+bounds.height/2];
        window.pointerEvidence={rect:rect.toJSON(),point,option:getInstanceByDom(host).getOption().series};
        getInstanceByDom(host).on('click',event=>{window.pointerEvidence.clicked={data:event.data,componentType:event.componentType}});
        return {x:rect.x+point[0],y:rect.y+point[1]};
      })()`)
      await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...coordinate })
      await waitUntil("document.querySelector('.cortex-tooltip')?.textContent.includes('580')")
      await capture('hover-' + width)
      await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...coordinate, button: 'left', buttons: 1, clickCount: 1 })
      await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...coordinate, button: 'left', clickCount: 1 })
      await waitUntil("document.querySelector('section[aria-label=\"Selected observation\"]').textContent.includes('580')")
      await capture('selected-' + width)
      await evaluate("[...document.querySelectorAll('button')].find(node=>node.textContent==='Inspect selected observation').focus()")
      await key('Enter')
      await waitUntil("document.querySelector('[role=dialog]')?.textContent.includes('580')")
      await capture('drilldown-' + width)
      for (let index = 0; index < 6; index++) {
        await key('Tab')
        assert.ok(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)"))
      }
      await key('Escape')
      await waitUntil("!document.querySelector('[role=dialog]')")
      await waitUntil("document.activeElement.textContent === 'Inspect selected observation'")
      await capture('dismissed-' + width)
      await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-contrast', value: 'more' }] })
      await new Promise(resolve => setTimeout(resolve, 200))
      assert.equal(await evaluate("getComputedStyle(document.querySelector('main')).backgroundImage"), 'none')
      await capture('contrast-reduced-' + width)
      await command('Emulation.setEmulatedMedia', { features: [] })
      await evaluate("document.querySelector('[aria-label=\"Fixture state\"]').focus()")
      await key('Enter')
      await waitUntil("document.querySelector('[role=option][data-state=unchecked]')")
      await evaluate("[...document.querySelectorAll('[role=option]')].find(node=>node.textContent==='Unavailable').click()")
      await waitUntil("document.querySelectorAll('[data-state=unavailable]').length === 5")
      await capture('unavailable-' + width)
      interactionMetrics = await evaluate('window.visualMetrics')
      assert.ok(interactionMetrics.interactions.every(duration => duration < 200), 'Observed interaction exceeded 200ms')
      await command('Page.reload', { ignoreCache: true })
      await waitUntil("[...document.querySelectorAll('.cortex-chart')].filter(host=>host.querySelector('canvas')).length === 5")
    }
    operation = 'audit example at ' + width
    await evaluate(readFileSync(axeFile, 'utf8'))
    const axe = await evaluate("(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:result.violations,passes:result.passes.length}})()")
    const metrics = interactionMetrics ?? await evaluate('window.visualMetrics')
    assert.ok(metrics.lcp < 2500 && metrics.cls < 0.1, JSON.stringify(metrics))
    const theme = await evaluate("getComputedStyle(document.querySelector('main')).backgroundImage")
    const readability = await evaluate(`(() => {
      const style=getComputedStyle(document.querySelector('main'));
      const canvas=document.createElement('canvas'); canvas.width=canvas.height=1;
      const context=canvas.getContext('2d',{willReadFrequently:true});
      const paint=name=>{context.fillStyle=style.getPropertyValue('--cortex-'+name);context.fillRect(0,0,1,1)};
      paint('background'); paint('atmosphere'); paint('atmosphere');
      const upperBackground=[...context.getImageData(0,0,1,1).data].slice(0,3);
      const pigment=name=>{context.clearRect(0,0,1,1);paint(name);return [...context.getImageData(0,0,1,1).data].slice(0,3)};
      const luminance=rgb=>{const linear=rgb.map(value=>{const channel=value/255;return channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4});return linear[0]*0.2126+linear[1]*0.7152+linear[2]*0.0722};
      const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+0.05)/(Math.min(luminance(a),luminance(b))+0.05);
      return {method:'Conservative two full-intensity atmosphere peaks over Background; actual gradients cannot exceed this bound',
        upperBackground, denseLabelRatio:ratio(pigment('steel-bright'),upperBackground),
        headingRatio:ratio(pigment('text-primary'),upperBackground),
        inputEdgeRatio:ratio(pigment('control-edge'),pigment('surface'))};
    })()`)
    assert.ok(readability.denseLabelRatio >= 4.5 && readability.headingRatio >= 4.5 && readability.inputEdgeRatio >= 3, JSON.stringify(readability))
    audit.push({ width, axe, metrics, theme, readability })
    assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations))
  }
  operation = 'verify Foundation current consumers and mounted repaint'
  await verifyFoundationVisuals({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile })
  await verifyLayoutScalability({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile })
  }
  await verifyPortalControls({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile })
  const errors = events.filter(event => event.method === 'Runtime.exceptionThrown' ||
    (event.method === 'Runtime.consoleAPICalled' && ['error','warning'].includes(event.params.type)))
  writeFileSync(paths.joinPath(evidence, 'audit.json'), JSON.stringify({ audit, errors }, null, 2))
  assert.equal(errors.length, 0, JSON.stringify(errors))
  if (reference) {
    operation = 'capture side-by-side reference comparison'
    const pigments = await evaluate("(()=>{const style=getComputedStyle(document.querySelector('main'));return {background:style.getPropertyValue('--cortex-background'),text:style.getPropertyValue('--cortex-text-primary'),font:style.getPropertyValue('--cortex-font-mono')}})()")
    const frame = await command('Page.getFrameTree')
    const images = [reference, paths.joinPath(evidence, 'resting-1440.png'), paths.joinPath(evidence, 'resting-375.png')]
      .map(path => 'data:image/png;base64,' + readFileSync(path).toString('base64'))
    const html = `<html lang="en"><title>Reference comparison</title><body style="background:${pigments.background};color:${pigments.text};font-family:${pigments.font}"><h1>Operator reference / Foundation desktop / Foundation mobile</h1><div style="display:grid;grid-template-columns:1fr 1fr 1fr;align-items:start">${images.map((src,index)=>`<figure><figcaption>${['Reference #61165','1440px fixture','375px fixture'][index]}</figcaption><img alt="${['Operator approved composition','Foundation desktop composition','Foundation mobile composition'][index]}" style="width:100%;height:auto;max-height:85vh;object-fit:contain;object-position:top" src="${src}"></figure>`).join('')}</div></body></html>`
    await command('Page.setDocumentContent', {frameId:frame.frameTree.frame.id,html})
    await command('Emulation.setDeviceMetricsOverride', {width:2100,height:1800,deviceScaleFactor:1,mobile:false})
    await waitUntil('[...document.images].every(image=>image.complete && image.naturalWidth > 0)')
    await capture('comparison')
  }
  logger.log('Cinematic browser observations verified: scope=' + scope + ', runtime_errors=0, evidence=' + evidence, 'verbose')
} catch (error) {
  logger.log('Cinematic browser failed: operation=' + operation + ', evidence=' + evidence + ', error=' + error.stack, 'error')
  process.stderr.write(error.stack + '\n')
  process.exitCode = 1
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      await capture('failure')
      writeFileSync(paths.joinPath(evidence, 'pointer-failure.json'), JSON.stringify(await evaluate('window.pointerEvidence'), null, 2))
    } catch (captureError) {
      logger.log('Cinematic failure capture failed: evidence=' + evidence + ', error=' + captureError.stack, 'error')
    }
  }
} finally {
  for (const waiter of pending.values()) clearTimeout(waiter.timer)
  pending.clear()
  if (socket) {
    try {
      logger.log('Cinematic socket disposal requested: debug=' + debug + ', target=' + target?.id + ', evidence=' + evidence, 'verbose')
      socket.removeEventListener('message', receive)
      if (socket.readyState !== WebSocket.CLOSED) {
        await new Promise((resolve, reject) => {
          const closed = () => { clearTimeout(timer); resolve() }
          const timer = setTimeout(() => { socket.removeEventListener('close', closed); reject(new Error('Socket close deadline')) }, 3000)
          socket.addEventListener('close', closed, { once: true })
          try { socket.close() } catch (error) {
            clearTimeout(timer)
            socket.removeEventListener('close', closed)
            reject(error)
          }
        })
      }
      logger.log('Cinematic socket disposed: debug=' + debug + ', target=' + target?.id + ', evidence=' + evidence, 'verbose')
    } catch (error) {
      logger.log('Cinematic socket disposal failed: debug=' + debug + ', target=' + target?.id + ', evidence=' + evidence + ', error=' + error.stack, 'error')
      process.stderr.write(error.stack + '\n')
      process.exitCode = 1
    } finally { socket = undefined }
  }
  if (target) {
    try {
      logger.log('Cinematic target disposal requested: debug=' + debug + ', target=' + target.id + ', evidence=' + evidence, 'verbose')
      const closed = await fetch(debug + '/json/close/' + target.id)
      assert.ok(closed.ok, 'Close cinematic target returned ' + closed.status)
      logger.log('Cinematic target disposed: debug=' + debug + ', target=' + target.id + ', status=' + closed.status + ', evidence=' + evidence, 'verbose')
    } catch (error) {
      logger.log('Cinematic target disposal failed: debug=' + debug + ', target=' + target.id + ', evidence=' + evidence + ', error=' + error.stack, 'error')
      process.stderr.write(error.stack + '\n')
      process.exitCode = 1
    } finally { target = undefined }
  }
  const eventPath = paths.joinPath(evidence, 'events.json')
  try {
    logger.log('Cinematic event persistence requested: path=' + eventPath, 'verbose')
    writeFileSync(eventPath, JSON.stringify(events, null, 2))
    logger.log('Cinematic events persisted: path=' + eventPath + ', events=' + events.length, 'verbose')
  } catch (error) {
    logger.log('Cinematic event persistence failed: path=' + eventPath + ', error=' + error.stack, 'error')
    process.stderr.write(error.stack + '\n')
    process.exitCode = 1
  }
}
if (!process.exitCode) logger.log('Cinematic browser flow and disposal verified: origin=' + origin + ', evidence=' + evidence, 'success')
